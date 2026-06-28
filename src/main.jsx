import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import DomeGallery from './DomeGallery';
import Particles from './Particles';
import TargetCursor from './TargetCursor';
import './styles.css';

const navItems = [
  { label: 'HOME', href: '#home' },
  { label: 'PROFILE', href: '#about' },
  { label: 'WORKS', href: '#projects' },
  { label: 'CONTACT', href: '#contact' },
];

const particleColors = ['#ffffff', '#8fa3a5', '#ff321f'];

const heroVideos = [
  {
    src: '/media/hero-background.mp4',
    poster: '/media/hero-custom.jpg',
    label: '01',
  },
  {
    src: '/media/hero-video-02.mp4',
    poster: '/media/hero-video-02-poster.jpg',
    label: '02',
  },
  {
    src: '/media/hero-video-03.mp4',
    poster: '/media/hero-video-03-poster.jpg',
    label: '03',
  },
];

const projectCards = [
  {
    title: '香山里二期',
    type: 'Residence / Full Case Design',
    description: '以柔和暖调、复古线条与细腻软装，建立松弛而有秩序的居住场景。',
    image: '/media/project-xiangshan-01-display.jpg',
    gallery: [
      '/media/project-xiangshan-01-display.jpg',
      '/media/project-xiangshan-02-display.jpg',
      '/media/project-xiangshan-03-display.jpg',
      '/media/project-xiangshan-04-display.jpg',
      '/media/project-xiangshan-05-display.jpg',
      '/media/project-xiangshan-06-display.jpg',
      '/media/project-xiangshan-07-display.jpg',
      '/media/project-xiangshan-08-display.jpg',
      '/media/project-xiangshan-09-display.jpg',
    ],
  },
  {
    title: '仁恒深之源',
    type: 'Residence / Full Case Design',
    description: '以深木色、弧形天花与石材肌理，组织沉稳克制的都会居住秩序。',
    image: '/media/project-renheng-06-display.jpg',
    gallery: [
      '/media/project-renheng-01-display.jpg',
      '/media/project-renheng-02-display.jpg',
      '/media/project-renheng-03-display.jpg',
      '/media/project-renheng-04-display.jpg',
      '/media/project-renheng-05-display.jpg',
      '/media/project-renheng-06-display.jpg',
      '/media/project-renheng-07-display.jpg',
      '/media/project-renheng-08-display.jpg',
      '/media/project-renheng-09-display.jpg',
      '/media/project-renheng-10-display.jpg',
      '/media/project-renheng-11-display.jpg',
    ],
  },
  {
    title: '兰溪谷',
    type: 'Residence / Full Case Design',
    description: '以温润木色、柔和曲线与自然光感，塑造松弛明亮的居住氛围。',
    image: '/media/project-lanxigu-02-display.jpg',
    gallery: [
      '/media/project-lanxigu-01-display.jpg',
      '/media/project-lanxigu-02-display.jpg',
      '/media/project-lanxigu-03-display.jpg',
      '/media/project-lanxigu-04-display.jpg',
      '/media/project-lanxigu-05-display.jpg',
      '/media/project-lanxigu-06-display.jpg',
      '/media/project-lanxigu-07-display.jpg',
      '/media/project-lanxigu-08-display.jpg',
      '/media/project-lanxigu-09-display.jpg',
    ],
  },
  {
    title: '中心天元',
    type: 'Residence / Full Case Design',
    description: '以暖调石材、柔和曲线与跳色家具，建立明亮松弛的都会居住场景。',
    image: '/media/project-tianyuan-02-display.jpg',
    gallery: [
      '/media/project-tianyuan-01-display.jpg',
      '/media/project-tianyuan-02-display.jpg',
      '/media/project-tianyuan-03-display.jpg',
      '/media/project-tianyuan-04-display.jpg',
      '/media/project-tianyuan-05-display.jpg',
      '/media/project-tianyuan-06-display.jpg',
      '/media/project-tianyuan-07-display.jpg',
      '/media/project-tianyuan-08-display.jpg',
      '/media/project-tianyuan-09-display.jpg',
      '/media/project-tianyuan-10-display.jpg',
      '/media/project-tianyuan-11-display.jpg',
    ],
  },
  {
    title: '万科 臻湾悦',
    type: 'Residence / Full Case Design',
    description: '以暖木色、柔和织物与城市景观为线索，呈现松弛而精致的现代居住场景。',
    image: '/media/project-zhenwanyue-01-display.jpg',
    gallery: [
      '/media/project-zhenwanyue-01-display.jpg',
      '/media/project-zhenwanyue-02-display.jpg',
      '/media/project-zhenwanyue-03-display.jpg',
      '/media/project-zhenwanyue-04-display.jpg',
      '/media/project-zhenwanyue-05-display.jpg',
      '/media/project-zhenwanyue-06-display.jpg',
      '/media/project-zhenwanyue-07-display.jpg',
      '/media/project-zhenwanyue-08-display.jpg',
      '/media/project-zhenwanyue-09-display.jpg',
      '/media/project-zhenwanyue-10-display.jpg',
      '/media/project-zhenwanyue-11-display.jpg',
      '/media/project-zhenwanyue-12-display.jpg',
    ],
  },
  {
    title: '黑白调',
    type: 'Residence / Full Case Design',
    description: '以黑白灰的克制关系、石材纹理与线性灯光，塑造冷静利落的现代空间秩序。',
    image: '/media/project-heibaidiao-04-display.jpg',
    gallery: [
      '/media/project-heibaidiao-01-display.jpg',
      '/media/project-heibaidiao-02-display.jpg',
      '/media/project-heibaidiao-03-display.jpg',
      '/media/project-heibaidiao-04-display.jpg',
      '/media/project-heibaidiao-05-display.jpg',
      '/media/project-heibaidiao-06-display.jpg',
      '/media/project-heibaidiao-07-display.jpg',
    ],
  },
];

const domeGalleryImages = projectCards.flatMap((project) =>
  project.gallery.slice(0, 3).map((src, index) => ({
    src,
    alt: `${project.title} ${index + 1}`,
  }))
);

const strengths = [
  ['空间策略', '从功能、动线、尺度和使用者关系出发，建立清晰的空间骨架。'],
  ['材质控制', '协调石材、金属、木饰面与灯光之间的比例关系。'],
  ['全案落地', '覆盖概念、深化、软装、施工配合与现场问题闭环。'],
  ['审美表达', '以克制、精确的细节语言塑造高级且耐看的空间气质。'],
];

const stats = [
  ['5+', '年设计经验'],
  ['50+', '完成项目'],
  ['96%', '推荐率'],
];

const aboutSlides = [
  {
    key: 'profile',
    label: '个人介绍',
    title: 'Quiet space\nclear order',
    subtitle: '室内设计师 / 全案设计',
    profileInfo: ['姓名：龚缘', '年龄：27', '院校：湖南理工大学（室内设计）'],
    experience: ['2022——2023  猿厂营造 助理设计师', '2023——至今  时光筑造 设计师'],
    description: '我习惯从使用者的真实生活方式切入，把空间动线、材质比例、光影层次和落地细节放在同一个系统里思考。',
    media: ['/media/about-profile-00.jpg', '/media/about-profile-01.jpg', '/media/about-profile-02.jpg', '/media/about-profile-03.jpg'],
  },
  {
    key: 'challenge',
    label: '探索与挑战',
    title: 'Explore\nand challenge',
    subtitle: '个人爱好 / 户外体验',
    description: '喜欢把自己放进新的环境里，观察身体、空间和情绪之间的关系。未知感会让我保持敏锐。',
    media: [
      '/media/about-challenge-01-web.mp4',
      '/media/about-challenge-02.jpg',
      '/media/about-challenge-03.jpg',
      '/media/about-challenge-04.jpg',
      '/media/about-challenge-05.jpg',
      '/media/about-challenge-06.jpg',
      '/media/about-challenge-07.jpg',
    ],
  },
  {
    key: 'tipsy',
    label: '微醺',
    title: 'Slow night\nsmall ritual',
    subtitle: '个人爱好 / 微醺时刻',
    description: '调一杯酒、看一段影像、整理一天的灵感。微醺不是逃离，而是给感官留一点松弛。',
    media: ['/media/about-tipsy-01.jpg', '/media/about-tipsy-02.jpg', '/media/about-tipsy-03.jpg'],
  },
  {
    key: 'cooking',
    label: '烹饪',
    title: 'Flavor\nand texture',
    subtitle: '个人爱好 / 烹饪',
    description: '做饭和做空间很像：控制火候、层次、比例和最后的呈现。味觉也是一种材料训练。',
    media: [
      '/media/about-cooking-01.jpg',
      '/media/about-cooking-02.jpg',
      '/media/about-cooking-03.jpg',
      '/media/about-cooking-04.jpg',
      '/media/about-cooking-05.jpg',
    ],
  },
  {
    key: 'site',
    label: '工地日常',
    title: 'On site\nin detail',
    subtitle: '工作日常 / 工地',
    description: '工地是方案真正被验证的地方。尺寸、收口、材质交接和灯光落点，都需要在现场被再次校准。',
    media: [
      '/media/about-site-01.jpg',
      '/media/about-site-02.jpg',
      '/media/about-site-03.jpg',
      '/media/about-site-04.jpg',
      '/media/about-site-05.jpg',
      '/media/about-site-06.jpg',
      '/media/about-site-07.jpg',
      '/media/about-site-08.jpg',
    ],
  },
  {
    key: 'project',
    label: '项目日常',
    title: 'Project\nrhythm',
    subtitle: '工作日常 / 项目',
    description: '从概念到落地，项目推进依赖清晰的节奏：沟通、推敲、取舍、确认，再进入下一轮深化。',
    media: [
      '/media/about-project-01.jpg',
      '/media/about-project-02.jpg',
      '/media/about-project-03.jpg',
      '/media/about-project-04.jpg',
      '/media/about-project-05.jpg',
      '/media/about-project-06.jpg',
      '/media/about-project-07.jpg',
    ],
  },
];

function App() {
  const heroVideoRef = useRef(null);
  const [activeHash, setActiveHash] = useState('#home');
  const [activeHeroVideoIndex, setActiveHeroVideoIndex] = useState(0);
  const [activeAboutIndex, setActiveAboutIndex] = useState(0);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeProjectIndex, setActiveProjectIndex] = useState(null);
  const [activeProjectImageIndex, setActiveProjectImageIndex] = useState(0);
  const [isProjectZoomed, setIsProjectZoomed] = useState(false);
  const projectWheelLockRef = useRef(false);
  const activeHeroVideo = heroVideos[activeHeroVideoIndex];
  const activeAbout = aboutSlides[activeAboutIndex];
  const activeMedia = activeAbout.media[activeImageIndex % activeAbout.media.length];
  const activeMediaIsVideo = /\.(mp4|webm|mov)$/i.test(activeMedia);
  const activeProject = activeProjectIndex === null ? null : projectCards[activeProjectIndex];
  const activeProjectGallery = activeProject?.gallery || [];
  const activeProjectImage = activeProjectGallery[activeProjectImageIndex] || activeProject?.image;
  const goToPreviousHeroVideo = () => {
    setActiveHeroVideoIndex((value) => (value - 1 + heroVideos.length) % heroVideos.length);
  };
  const goToNextHeroVideo = () => {
    setActiveHeroVideoIndex((value) => (value + 1) % heroVideos.length);
  };
  const openProject = (index) => {
    setActiveProjectIndex(index);
    setActiveProjectImageIndex(0);
    setIsProjectZoomed(false);
  };
  const closeProject = () => {
    setActiveProjectIndex(null);
    setIsProjectZoomed(false);
  };
  const goToPreviousProjectImage = () => {
    setActiveProjectImageIndex((value) => (value - 1 + activeProjectGallery.length) % activeProjectGallery.length);
    setIsProjectZoomed(false);
  };
  const goToNextProjectImage = () => {
    setActiveProjectImageIndex((value) => (value + 1) % activeProjectGallery.length);
    setIsProjectZoomed(false);
  };
  const handleProjectWheel = (event) => {
    if (activeProjectGallery.length <= 1 || Math.abs(event.deltaY) < 20 || projectWheelLockRef.current) return;

    event.preventDefault();
    projectWheelLockRef.current = true;
    if (event.deltaY > 0) {
      goToNextProjectImage();
    } else {
      goToPreviousProjectImage();
    }
    window.setTimeout(() => {
      projectWheelLockRef.current = false;
    }, 320);
  };

  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;
    const playVideo = () => {
      video.play().catch(() => {
        video.controls = true;
      });
    };
    video.load();
    playVideo();
    video.addEventListener('canplay', playVideo);
    return () => video.removeEventListener('canplay', playVideo);
  }, [activeHeroVideoIndex]);

  useEffect(() => {
    const syncHash = () => setActiveHash(window.location.hash || '#home');
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  useEffect(() => {
    const sectionIds = navItems.map((item) => item.href.slice(1));
    let ticking = false;

    const syncActiveSection = () => {
      const currentSection = sectionIds.reduce((current, sectionId) => {
        const section = document.getElementById(sectionId);
        if (!section) return current;

        const rect = section.getBoundingClientRect();
        return rect.top <= window.innerHeight * 0.42 ? `#${sectionId}` : current;
      }, '#home');

      setActiveHash(currentSection);
      ticking = false;
    };

    const requestSync = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(syncActiveSection);
    };

    syncActiveSection();
    window.addEventListener('scroll', requestSync, { passive: true });
    window.addEventListener('resize', requestSync);
    return () => {
      window.removeEventListener('scroll', requestSync);
      window.removeEventListener('resize', requestSync);
    };
  }, []);

  useEffect(() => {
    if (activeAbout.media.length <= 1 || activeMediaIsVideo) return undefined;

    const timer = window.setInterval(() => {
      setActiveImageIndex((value) => (value + 1) % activeAbout.media.length);
    }, 1500);

    return () => window.clearInterval(timer);
  }, [activeAbout.media.length, activeAboutIndex, activeMediaIsVideo]);

  useEffect(() => {
    if (!activeProject) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeProject();
      if (event.key === 'ArrowLeft') goToPreviousProjectImage();
      if (event.key === 'ArrowRight') goToNextProjectImage();
    };

    document.body.classList.add('hasProjectOverlay');
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.classList.remove('hasProjectOverlay');
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeProject, activeProjectGallery.length]);

  useEffect(() => {
    const revealTargets = document.querySelectorAll(
      '.sectionTitle, .aboutSwitch, .strengthCard, .projectCard, .projectsMore, .domePreview, .contactInner'
    );

    revealTargets.forEach((target) => target.classList.add('revealItem'));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('isVisible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.12 }
    );

    revealTargets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  return (
    <main>
      {!activeProject && <TargetCursor spinDuration={2} hideDefaultCursor parallaxOn />}
      <header className="siteHeader">
        <a className="siteLogo cursor-target" href="#home" aria-label="返回首页">
          <span>G</span><span>Y</span>
          <strong>DESIGNCORE</strong>
        </a>
        <nav className="siteNav" aria-label="主导航">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`cursor-target ${activeHash === item.href ? 'active' : ''}`}
              onClick={() => setActiveHash(item.href)}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="socialDots" aria-label="社交链接">
          <a className="cursor-target" href="mailto:1958698105@qq.com" aria-label="Email">E</a>
          <a className="cursor-target" href="tel:+8613800000000" aria-label="Phone">P</a>
          <a className="cursor-target" href="#contact" aria-label="Contact">C</a>
        </div>
      </header>

      <section className="hero" id="home">
        <video
          key={activeHeroVideo.src}
          ref={heroVideoRef}
          className="heroVideo"
          src={activeHeroVideo.src}
          poster={activeHeroVideo.poster}
          autoPlay
          muted
          preload="auto"
          playsInline
          onEnded={goToNextHeroVideo}
        />
        <div className="heroImage" />
        <div className="scanOverlay" />
        <div className="heroCenter">
          <p className="microText">INTERIOR DESIGNER / FULL CASE DESIGN</p>
          <h1>DESIGNCORE</h1>
          <p className="heroIntro">
            I shape quiet interiors through material, light, order and emotional precision.
          </p>
          <div className="heroActions">
            <a className="cursor-target" href="#projects">VIEW WORKS</a>
            <a className="cursor-target" href="#contact">START A PROJECT</a>
          </div>
        </div>
        <div className="heroPreviewDock" aria-label="首屏视频预览">
          <button
            className="heroPreviewArrow cursor-target"
            type="button"
            onClick={goToPreviousHeroVideo}
            aria-label="上一个首屏视频"
          >
            ←
          </button>
          <div className="heroPreviewCards">
            {heroVideos.map((video, index) => (
              <button
                className={`heroPreviewCard cursor-target ${activeHeroVideoIndex === index ? 'active' : ''}`}
                type="button"
                key={video.src}
                onClick={() => setActiveHeroVideoIndex(index)}
                aria-label={`切换到首屏视频 ${video.label}`}
              >
                <img src={video.poster} alt="" />
                <span>{video.label}</span>
              </button>
            ))}
          </div>
          <button
            className="heroPreviewArrow cursor-target"
            type="button"
            onClick={goToNextHeroVideo}
            aria-label="下一个首屏视频"
          >
            →
          </button>
        </div>
        <a className="scrollCue cursor-target" href="#projects" aria-label="查看作品">⌄</a>
      </section>

      <div className="particleContent">
        {!activeProject && (
          <Particles
            className="globalParticles"
            particleColors={particleColors}
            particleCount={520}
            particleSpread={18}
            speed={0.16}
            particleBaseSize={130}
            sizeRandomness={1.7}
            cameraDistance={22}
            alphaParticles
            moveParticlesOnHover
            particleHoverFactor={0.35}
            pixelRatio={1.5}
          />
        )}
        <div className="particleContentInner">
      <section className="about section" id="about">
        <div className="aboutSwitch shell">
          <div className="aboutBrand">GRIT.</div>
          <div className="aboutMiniNav">
            {aboutSlides.map((slide, index) => (
              <button
                className={`cursor-target ${activeAboutIndex === index ? 'active' : ''}`}
                type="button"
                key={slide.key}
                onClick={() => {
                  setActiveAboutIndex(index);
                  setActiveImageIndex(0);
                }}
              >
                {slide.label}
              </button>
            ))}
          </div>
          <button
            className="aboutMenu cursor-target"
            type="button"
            aria-label="下一张图片"
            onClick={() => setActiveImageIndex((value) => value + 1)}
          >
            <span />
            <span />
            <span />
          </button>

          <div className={`aboutImageStage ${['profile', 'site'].includes(activeAbout.key) ? 'isMonochrome' : ''}`}>
            {activeMediaIsVideo ? (
              <video
                src={activeMedia}
                poster={activeAbout.key === 'challenge' ? '/media/about-challenge-poster.jpg' : undefined}
                autoPlay
                muted
                playsInline
                preload="auto"
                aria-label={activeAbout.label}
                onEnded={() => setActiveImageIndex((value) => (value + 1) % activeAbout.media.length)}
                onError={() => setActiveImageIndex((value) => (value + 1) % activeAbout.media.length)}
              />
            ) : (
              <img src={activeMedia} alt={activeAbout.label} />
            )}
          </div>
          <button
            className="aboutImageNext cursor-target"
            type="button"
            onClick={() => setActiveImageIndex((value) => value + 1)}
            aria-label="切换图片"
          >
            ×
          </button>

          <div className="aboutHalo" />
          <div className={`aboutMainCopy ${activeAbout.key === 'profile' ? 'isProfileCopy' : ''}`}>
            <p className="microText">{activeAbout.subtitle}</p>
            <h2>{activeAbout.title.split('\n').map((line) => <React.Fragment key={line}>{line}<br /></React.Fragment>)}</h2>
            {activeAbout.key === 'profile' ? (
              <div className="profileBrief">
                <div className="profileBriefBlock">
                  {activeAbout.profileInfo.map((item) => <span key={item}>{item}</span>)}
                </div>
                <div className="profileBriefBlock">
                  <strong>从业经历：</strong>
                  {activeAbout.experience.map((item) => <span key={item}>{item}</span>)}
                </div>
                <div className="profileBriefPhilosophy">
                  <strong>设计理念：</strong>
                  <p>{activeAbout.description}</p>
                </div>
              </div>
            ) : (
              <p>{activeAbout.description}</p>
            )}
          </div>

          <div className="aboutPager">
            <strong>{String(activeAboutIndex + 1).padStart(2, '0')}</strong>
            <span>{String(aboutSlides.length).padStart(2, '0')}</span>
          </div>

          <div className="aboutStatsStrip">
            {stats.map(([number, label]) => (
              <span key={label}><strong>{number}</strong>{label}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="strengths section">
        <div className="sectionTitle">
          <p>CAPABILITIES</p>
          <h2>ADVANTAGES</h2>
        </div>
        <div className="strengthGrid shell">
          {strengths.map(([title, description]) => (
            <article className="strengthCard" key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="projects section" id="projects">
        <div className="sectionTitle">
          <p>SELECTED</p>
          <h2>WORKS</h2>
        </div>
        <div className="projectRail shell">
          {projectCards.map((project, index) => (
            <article className="projectCard" key={project.title}>
              <div className="mediaFrame">
                <button
                  className="projectOpen cursor-target"
                  type="button"
                  onClick={() => openProject(index)}
                  aria-label={`预览${project.title}`}
                >
                  <img src={project.image} alt={project.title} />
                  <span className="playIcon">+</span>
                </button>
              </div>
              <h3>{project.title}</h3>
              <span>{project.type}</span>
              <p>{project.description}</p>
            </article>
          ))}
        </div>
        <div className="projectsMore">
          <a className="cursor-target" href="#contact">了解更多</a>
        </div>
        <div className="domePreview shell" aria-label="作品图片预览">
          <DomeGallery
            images={domeGalleryImages}
            fit={0.76}
            minRadius={900}
            maxVerticalRotationDeg={16}
            segments={20}
            dragDampening={4.2}
            openedImageWidth="560px"
            openedImageHeight="380px"
            imageBorderRadius="8px"
            openedImageBorderRadius="8px"
            grayscale
          />
        </div>
      </section>

      {activeProject && (
        <div className="projectOverlay" role="dialog" aria-modal="true" aria-label={activeProject.title} onClick={closeProject}>
          <div className="projectOverlayPanel" onClick={(event) => event.stopPropagation()} onWheel={handleProjectWheel}>
            <div className="projectOverlayTop">
              <div>
                <p>PROJECT PREVIEW</p>
                <h3>{activeProject.title}</h3>
                <span>{String(activeProjectImageIndex + 1).padStart(2, '0')} / {String(activeProjectGallery.length).padStart(2, '0')}</span>
              </div>
              <div className="projectOverlayControls">
                <button
                  className="projectZoomControl cursor-target"
                  type="button"
                  onClick={() => setIsProjectZoomed((value) => !value)}
                >
                  {isProjectZoomed ? '还原' : '放大'}
                </button>
                <button className="projectClose cursor-target" type="button" onClick={closeProject} aria-label="关闭项目预览">×</button>
              </div>
            </div>
            <button
              className="projectNavButton projectNavButtonLeft cursor-target"
              type="button"
              onClick={goToPreviousProjectImage}
              aria-label="上一张图片"
            >
              ←
            </button>
            <button
              className="projectNavButton projectNavButtonRight cursor-target"
              type="button"
              onClick={goToNextProjectImage}
              aria-label="下一张图片"
            >
              →
            </button>
            <figure className={`projectLargeImage ${isProjectZoomed ? 'isZoomed' : ''}`}>
              <button
                className="projectZoomButton cursor-target"
                type="button"
                onDoubleClick={() => setIsProjectZoomed((value) => !value)}
                aria-label={isProjectZoomed ? '还原图片' : '放大图片'}
              >
                <img src={activeProjectImage} alt={`${activeProject.title} ${activeProjectImageIndex + 1}`} />
              </button>
            </figure>
            <div className="projectThumbs" aria-label="项目图片列表">
              {activeProjectGallery.map((image, index) => (
                <button
                  className={`projectThumb cursor-target ${activeProjectImageIndex === index ? 'active' : ''}`}
                  type="button"
                  key={image}
                  onClick={() => {
                    setActiveProjectImageIndex(index);
                    setIsProjectZoomed(false);
                  }}
                  aria-label={`查看第 ${index + 1} 张图片`}
                >
                  <img src={image.replace('-display.jpg', '-thumb.jpg')} alt="" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <section className="contactEnd" id="contact">
        <div className="contactInner shell">
          <p className="microText">CONTACT</p>
          <h2>让下一个空间，从一次清晰的沟通开始。</h2>
          <div className="contactActions">
            <a className="cursor-target" href="mailto:1958698105@qq.com">1958698105@qq.com</a>
          </div>
        </div>
      </section>

      <footer className="footer">
        <p>GY DESIGNCORE SOCIAL</p>
        <div className="socialDots">
          <a className="cursor-target" href="mailto:1958698105@qq.com" aria-label="Email">E</a>
          <a className="cursor-target" href="tel:+8613800000000" aria-label="Phone">P</a>
          <a className="cursor-target" href="#home" aria-label="Home">H</a>
        </div>
      </footer>
        </div>
      </div>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
