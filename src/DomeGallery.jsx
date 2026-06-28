import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useGesture } from '@use-gesture/react';
import './DomeGallery.css';

const DEFAULT_IMAGES = [
  '/media/project-heibaidiao-01-display.jpg',
  '/media/project-heibaidiao-02-display.jpg',
  '/media/project-heibaidiao-03-display.jpg',
  '/media/project-zhenwanyue-01-display.jpg',
  '/media/project-zhenwanyue-04-display.jpg',
  '/media/project-renheng-06-display.jpg',
  '/media/project-lanxigu-02-display.jpg',
  '/media/project-tianyuan-02-display.jpg',
];

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const normalizeAngle = (degrees) => ((degrees % 360) + 360) % 360;
const wrapAngleSigned = (degrees) => {
  const angle = (((degrees + 180) % 360) + 360) % 360;
  return angle - 180;
};
const getDataNumber = (element, name, fallback) => {
  const attr = element.dataset[name] ?? element.getAttribute(`data-${name}`);
  const parsed = attr == null ? NaN : parseFloat(attr);
  return Number.isFinite(parsed) ? parsed : fallback;
};

function buildItems(pool, segments) {
  const xCols = Array.from({ length: segments }, (_, index) => -37 + index * 2);
  const evenYs = [-4, -2, 0, 2, 4];
  const oddYs = [-3, -1, 1, 3, 5];
  const coords = xCols.flatMap((x, column) => {
    const ys = column % 2 === 0 ? evenYs : oddYs;
    return ys.map((y) => ({ x, y, sizeX: 2, sizeY: 2 }));
  });

  const normalizedImages = pool.map((image) => (typeof image === 'string' ? { src: image, alt: '' } : image));
  const usedImages = Array.from({ length: coords.length }, (_, index) => normalizedImages[index % normalizedImages.length]);

  return coords.map((coord, index) => ({
    ...coord,
    src: usedImages[index]?.src || '',
    alt: usedImages[index]?.alt || '',
  }));
}

function computeItemBaseRotation(offsetX, offsetY, sizeX, sizeY, segments) {
  const unit = 360 / segments / 2;
  return {
    rotateX: unit * (offsetY - (sizeY - 1) / 2),
    rotateY: unit * (offsetX + (sizeX - 1) / 2),
  };
}

export default function DomeGallery({
  images = DEFAULT_IMAGES,
  fit = 0.5,
  fitBasis = 'auto',
  minRadius = 600,
  maxRadius = Infinity,
  padFactor = 0.25,
  overlayBlurColor = '#020303',
  maxVerticalRotationDeg = 5,
  dragSensitivity = 20,
  enlargeTransitionMs = 300,
  segments = 35,
  dragDampening = 2,
  openedImageWidth = '250px',
  openedImageHeight = '350px',
  imageBorderRadius = '30px',
  openedImageBorderRadius = '30px',
  grayscale = true,
}) {
  const rootRef = useRef(null);
  const mainRef = useRef(null);
  const sphereRef = useRef(null);
  const frameRef = useRef(null);
  const viewerRef = useRef(null);
  const scrimRef = useRef(null);
  const focusedElRef = useRef(null);
  const originalTilePositionRef = useRef(null);
  const rotationRef = useRef({ x: 0, y: 0 });
  const startRotRef = useRef({ x: 0, y: 0 });
  const startPosRef = useRef(null);
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const inertiaRAF = useRef(null);
  const openingRef = useRef(false);
  const openStartedAtRef = useRef(0);
  const lastDragEndAt = useRef(0);
  const scrollLockedRef = useRef(false);

  const items = useMemo(() => buildItems(images, segments), [images, segments]);

  const applyTransform = useCallback((xDeg, yDeg) => {
    if (sphereRef.current) {
      sphereRef.current.style.transform = `translateZ(calc(var(--radius) * -1)) rotateX(${xDeg}deg) rotateY(${yDeg}deg)`;
    }
  }, []);

  const lockScroll = useCallback(() => {
    if (scrollLockedRef.current) return;
    scrollLockedRef.current = true;
    document.body.classList.add('dg-scroll-lock');
  }, []);

  const unlockScroll = useCallback(() => {
    if (!scrollLockedRef.current || rootRef.current?.getAttribute('data-enlarging') === 'true') return;
    scrollLockedRef.current = false;
    document.body.classList.remove('dg-scroll-lock');
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      const w = Math.max(1, width);
      const h = Math.max(1, height);
      const minDim = Math.min(w, h);
      const maxDim = Math.max(w, h);
      const aspect = w / h;
      let basis;

      if (fitBasis === 'min') basis = minDim;
      else if (fitBasis === 'max') basis = maxDim;
      else if (fitBasis === 'width') basis = w;
      else if (fitBasis === 'height') basis = h;
      else basis = aspect >= 1.3 ? w : minDim;

      let radius = basis * fit;
      radius = Math.min(radius, h * 1.35);
      radius = clamp(radius, minRadius, maxRadius);

      root.style.setProperty('--radius', `${Math.round(radius)}px`);
      root.style.setProperty('--viewer-pad', `${Math.max(8, Math.round(minDim * padFactor))}px`);
      root.style.setProperty('--overlay-blur-color', overlayBlurColor);
      root.style.setProperty('--tile-radius', imageBorderRadius);
      root.style.setProperty('--enlarge-radius', openedImageBorderRadius);
      root.style.setProperty('--image-filter', grayscale ? 'grayscale(1)' : 'none');
      applyTransform(rotationRef.current.x, rotationRef.current.y);
    });

    observer.observe(root);
    return () => observer.disconnect();
  }, [
    applyTransform,
    fit,
    fitBasis,
    grayscale,
    imageBorderRadius,
    maxRadius,
    minRadius,
    openedImageBorderRadius,
    overlayBlurColor,
    padFactor,
  ]);

  const stopInertia = useCallback(() => {
    if (inertiaRAF.current) {
      cancelAnimationFrame(inertiaRAF.current);
      inertiaRAF.current = null;
    }
  }, []);

  const startInertia = useCallback(
    (vx, vy) => {
      const maxVelocity = 1.4;
      let velocityX = clamp(vx, -maxVelocity, maxVelocity) * 80;
      let velocityY = clamp(vy, -maxVelocity, maxVelocity) * 80;
      let frames = 0;
      const dampening = clamp(dragDampening ?? 0.6, 0, 1);
      const friction = 0.94 + 0.055 * dampening;
      const stopThreshold = 0.015 - 0.01 * dampening;
      const maxFrames = Math.round(90 + 270 * dampening);

      const step = () => {
        velocityX *= friction;
        velocityY *= friction;
        if ((Math.abs(velocityX) < stopThreshold && Math.abs(velocityY) < stopThreshold) || ++frames > maxFrames) {
          inertiaRAF.current = null;
          return;
        }

        const nextX = clamp(rotationRef.current.x - velocityY / 200, -maxVerticalRotationDeg, maxVerticalRotationDeg);
        const nextY = wrapAngleSigned(rotationRef.current.y + velocityX / 200);
        rotationRef.current = { x: nextX, y: nextY };
        applyTransform(nextX, nextY);
        inertiaRAF.current = requestAnimationFrame(step);
      };

      stopInertia();
      inertiaRAF.current = requestAnimationFrame(step);
    },
    [applyTransform, dragDampening, maxVerticalRotationDeg, stopInertia]
  );

  useGesture(
    {
      onDragStart: ({ event }) => {
        if (focusedElRef.current) return;
        stopInertia();
        draggingRef.current = true;
        movedRef.current = false;
        startRotRef.current = { ...rotationRef.current };
        startPosRef.current = { x: event.clientX, y: event.clientY };
      },
      onDrag: ({ event, last, velocity = [0, 0], direction = [0, 0], movement }) => {
        if (focusedElRef.current || !draggingRef.current || !startPosRef.current) return;

        const dxTotal = event.clientX - startPosRef.current.x;
        const dyTotal = event.clientY - startPosRef.current.y;
        if (!movedRef.current && dxTotal * dxTotal + dyTotal * dyTotal > 16) movedRef.current = true;

        const nextX = clamp(startRotRef.current.x - dyTotal / dragSensitivity, -maxVerticalRotationDeg, maxVerticalRotationDeg);
        const nextY = wrapAngleSigned(startRotRef.current.y + dxTotal / dragSensitivity);
        rotationRef.current = { x: nextX, y: nextY };
        applyTransform(nextX, nextY);

        if (last) {
          draggingRef.current = false;
          let [velocityMagX, velocityMagY] = velocity;
          const [dirX, dirY] = direction;
          let vx = velocityMagX * dirX;
          let vy = velocityMagY * dirY;

          if (Math.abs(vx) < 0.001 && Math.abs(vy) < 0.001 && Array.isArray(movement)) {
            const [moveX, moveY] = movement;
            vx = clamp((moveX / dragSensitivity) * 0.02, -1.2, 1.2);
            vy = clamp((moveY / dragSensitivity) * 0.02, -1.2, 1.2);
          }
          if (Math.abs(vx) > 0.005 || Math.abs(vy) > 0.005) startInertia(vx, vy);
          if (movedRef.current) lastDragEndAt.current = performance.now();
          movedRef.current = false;
        }
      },
    },
    { target: mainRef, eventOptions: { passive: true } }
  );

  const closeFocusedItem = useCallback(() => {
    if (performance.now() - openStartedAtRef.current < 250) return;
    const el = focusedElRef.current;
    const overlay = viewerRef.current?.querySelector('.enlarge');
    if (!el || !overlay) return;

    const parent = el.parentElement;
    const refDiv = parent.querySelector('.item__image--reference');
    const originalPosition = originalTilePositionRef.current;
    if (!originalPosition) {
      overlay.remove();
      refDiv?.remove();
      focusedElRef.current = null;
      rootRef.current?.removeAttribute('data-enlarging');
      openingRef.current = false;
      unlockScroll();
      return;
    }

    const currentRect = overlay.getBoundingClientRect();
    const rootRect = rootRef.current.getBoundingClientRect();
    const closingOverlay = document.createElement('div');
    closingOverlay.className = 'enlarge-closing';
    closingOverlay.style.cssText = `position:absolute;left:${currentRect.left - rootRect.left}px;top:${currentRect.top - rootRect.top}px;width:${currentRect.width}px;height:${currentRect.height}px;z-index:9999;border-radius:var(--enlarge-radius, 32px);overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.35);transition:all ${enlargeTransitionMs}ms ease-out;pointer-events:none;margin:0;transform:none;`;

    const img = overlay.querySelector('img')?.cloneNode();
    if (img) {
      img.style.cssText = 'width:100%;height:100%;object-fit:cover;';
      closingOverlay.appendChild(img);
    }

    overlay.remove();
    rootRef.current.appendChild(closingOverlay);
    requestAnimationFrame(() => {
      closingOverlay.style.left = `${originalPosition.left - rootRect.left}px`;
      closingOverlay.style.top = `${originalPosition.top - rootRect.top}px`;
      closingOverlay.style.width = `${originalPosition.width}px`;
      closingOverlay.style.height = `${originalPosition.height}px`;
      closingOverlay.style.opacity = '0';
    });

    closingOverlay.addEventListener(
      'transitionend',
      () => {
        closingOverlay.remove();
        refDiv?.remove();
        parent.style.setProperty('--rot-y-delta', '0deg');
        parent.style.setProperty('--rot-x-delta', '0deg');
        el.style.visibility = '';
        el.style.zIndex = 0;
        focusedElRef.current = null;
        originalTilePositionRef.current = null;
        rootRef.current?.removeAttribute('data-enlarging');
        openingRef.current = false;
        document.body.classList.remove('dg-scroll-lock');
        scrollLockedRef.current = false;
      },
      { once: true }
    );
  }, [enlargeTransitionMs, unlockScroll]);

  useEffect(() => {
    const scrim = scrimRef.current;
    if (!scrim) return undefined;

    const onKey = (event) => {
      if (event.key === 'Escape') closeFocusedItem();
    };

    scrim.addEventListener('click', closeFocusedItem);
    window.addEventListener('keydown', onKey);
    return () => {
      scrim.removeEventListener('click', closeFocusedItem);
      window.removeEventListener('keydown', onKey);
    };
  }, [closeFocusedItem]);

  const openItemFromElement = useCallback(
    (el) => {
      if (openingRef.current) return;
      openingRef.current = true;
      openStartedAtRef.current = performance.now();
      lockScroll();

      const parent = el.parentElement;
      focusedElRef.current = el;
      const offsetX = getDataNumber(parent, 'offsetX', 0);
      const offsetY = getDataNumber(parent, 'offsetY', 0);
      const sizeX = getDataNumber(parent, 'sizeX', 2);
      const sizeY = getDataNumber(parent, 'sizeY', 2);
      const parentRot = computeItemBaseRotation(offsetX, offsetY, sizeX, sizeY, segments);
      const rotY = wrapAngleSigned(-(normalizeAngle(parentRot.rotateY) + normalizeAngle(rotationRef.current.y)));
      const rotX = -parentRot.rotateX - rotationRef.current.x;

      parent.style.setProperty('--rot-y-delta', `${rotY}deg`);
      parent.style.setProperty('--rot-x-delta', `${rotX}deg`);

      const refDiv = document.createElement('div');
      refDiv.className = 'item__image item__image--reference';
      refDiv.style.opacity = '0';
      refDiv.style.transform = `rotateX(${-parentRot.rotateX}deg) rotateY(${-parentRot.rotateY}deg)`;
      parent.appendChild(refDiv);

      const tileRect = refDiv.getBoundingClientRect();
      const mainRect = mainRef.current?.getBoundingClientRect();
      const frameRect = frameRef.current?.getBoundingClientRect();
      if (!mainRect || !frameRect || tileRect.width <= 0 || tileRect.height <= 0) {
        openingRef.current = false;
        focusedElRef.current = null;
        refDiv.remove();
        unlockScroll();
        return;
      }

      originalTilePositionRef.current = {
        left: tileRect.left,
        top: tileRect.top,
        width: tileRect.width,
        height: tileRect.height,
      };
      el.style.visibility = 'hidden';

      const overlay = document.createElement('div');
      overlay.className = 'enlarge';
      overlay.style.position = 'absolute';
      overlay.style.left = `${frameRect.left - mainRect.left}px`;
      overlay.style.top = `${frameRect.top - mainRect.top}px`;
      overlay.style.width = `${frameRect.width}px`;
      overlay.style.height = `${frameRect.height}px`;
      overlay.style.opacity = '0';
      overlay.style.zIndex = '30';
      overlay.style.transformOrigin = 'top left';
      overlay.style.transition = `transform ${enlargeTransitionMs}ms ease, opacity ${enlargeTransitionMs}ms ease`;

      const img = document.createElement('img');
      img.src = parent.dataset.src || el.querySelector('img')?.src || '';
      overlay.appendChild(img);
      viewerRef.current.appendChild(overlay);

      const scaleX = tileRect.width / frameRect.width;
      const scaleY = tileRect.height / frameRect.height;
      overlay.style.transform = `translate(${tileRect.left - frameRect.left}px, ${tileRect.top - frameRect.top}px) scale(${scaleX}, ${scaleY})`;

      setTimeout(() => {
        if (!overlay.parentElement) return;
        overlay.style.opacity = '1';
        overlay.style.transform = 'translate(0px, 0px) scale(1, 1)';
        rootRef.current?.setAttribute('data-enlarging', 'true');
      }, 16);

      if (openedImageWidth || openedImageHeight) {
        const onFirstEnd = (event) => {
          if (event.propertyName !== 'transform') return;
          overlay.removeEventListener('transitionend', onFirstEnd);
          const tempWidth = openedImageWidth || `${frameRect.width}px`;
          const tempHeight = openedImageHeight || `${frameRect.height}px`;
          overlay.style.transition = `left ${enlargeTransitionMs}ms ease, top ${enlargeTransitionMs}ms ease, width ${enlargeTransitionMs}ms ease, height ${enlargeTransitionMs}ms ease`;
          requestAnimationFrame(() => {
            overlay.style.left = `${frameRect.left - mainRect.left + (frameRect.width - parseFloat(tempWidth)) / 2}px`;
            overlay.style.top = `${frameRect.top - mainRect.top + (frameRect.height - parseFloat(tempHeight)) / 2}px`;
            overlay.style.width = tempWidth;
            overlay.style.height = tempHeight;
          });
        };
        overlay.addEventListener('transitionend', onFirstEnd);
      }
    },
    [enlargeTransitionMs, lockScroll, openedImageHeight, openedImageWidth, segments, unlockScroll]
  );

  const onTileClick = useCallback(
    (event) => {
      if (draggingRef.current || movedRef.current || openingRef.current) return;
      if (performance.now() - lastDragEndAt.current < 80) return;
      openItemFromElement(event.currentTarget);
    },
    [openItemFromElement]
  );

  useEffect(() => () => document.body.classList.remove('dg-scroll-lock'), []);

  return (
    <div
      ref={rootRef}
      className="sphere-root"
      style={{
        '--segments-x': segments,
        '--segments-y': segments,
        '--overlay-blur-color': overlayBlurColor,
        '--tile-radius': imageBorderRadius,
        '--enlarge-radius': openedImageBorderRadius,
        '--image-filter': grayscale ? 'grayscale(1)' : 'none',
      }}
    >
      <main ref={mainRef} className="sphere-main">
        <div className="stage">
          <div ref={sphereRef} className="sphere">
            {items.map((item, index) => (
              <div
                key={`${item.x},${item.y},${index}`}
                className="item"
                data-src={item.src}
                data-offset-x={item.x}
                data-offset-y={item.y}
                data-size-x={item.sizeX}
                data-size-y={item.sizeY}
                style={{
                  '--offset-x': item.x,
                  '--offset-y': item.y,
                  '--item-size-x': item.sizeX,
                  '--item-size-y': item.sizeY,
                }}
              >
                <button className="item__image" type="button" aria-label={item.alt || '打开图片'} onClick={onTileClick}>
                  <img src={item.src} draggable={false} alt={item.alt} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="overlay" />
        <div className="overlay overlay--blur" />
        <div className="edge-fade edge-fade--top" />
        <div className="edge-fade edge-fade--bottom" />

        <div className="viewer" ref={viewerRef}>
          <div ref={scrimRef} className="scrim" />
          <div ref={frameRef} className="frame" />
        </div>
      </main>
    </div>
  );
}
