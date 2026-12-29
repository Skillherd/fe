import { useEffect, useRef, useState } from 'react'
import githubIcon from '../../assets/github.svg'
import ranchImage from '../../assets/ranch.png'
import HomeLink from '../../components/HomeLink.tsx'
import Icon from '../../components/Icon.tsx'
import SkillGuide from './SkillGuide.tsx'
import './OnboardingPage.css'

type OnboardingPageProps = {
  onStart: () => void
}

function OnboardingPage({ onStart }: OnboardingPageProps) {
  const [scene, setScene] = useState<'loading' | 'ready' | 'error'>('loading')
  const heroRef = useRef<HTMLElement>(null)
  const guideRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return

    const updateFade = () => {
      const { top, height } = hero.getBoundingClientRect()
      const progress = Math.min(1, Math.max(0, -top / height))
      hero.style.setProperty('--scroll-progress', String(progress))
      hero.toggleAttribute('data-scrolled', progress > 0.15)
    }

    updateFade()
    window.addEventListener('scroll', updateFade, { passive: true })
    window.addEventListener('resize', updateFade)
    return () => {
      window.removeEventListener('scroll', updateFade)
      window.removeEventListener('resize', updateFade)
    }
  }, [])

  function showGuide() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    guideRef.current?.focus({ preventScroll: true })
    guideRef.current?.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth' })
  }

  const loginButton = (
    <button className="action primary large onboarding-login" onClick={onStart}>
      <img src={githubIcon} alt="" />
      깃허브로 로그인하기
    </button>
  )

  return (
    <main className="onboarding">
      <section className="onboarding-hero" ref={heroRef} aria-labelledby="onboarding-title" data-scene={scene}>
        <div className="onboarding-landscape">
          <img
            className="ranch-landscape"
            src={ranchImage}
            alt=""
            fetchPriority="high"
            onLoad={() => setScene('ready')}
            onError={() => setScene('error')}
          />
        </div>
        <header className="onboarding-header">
          <HomeLink />
        </header>
        <div className="onboarding-intro">
          <h1 id="onboarding-title">우리 팀의 <span>AI 스킬을</span> 한곳에</h1>
          <p>팀의 코딩 규칙을 함께 관리하고, 각자의 개발 환경에 바로 적용하세요.</p>
          {loginButton}
        </div>
        <button className="onboarding-down" aria-label="Skillherd 사용 방법 보기" onClick={showGuide}>
          <Icon name="down" size={22} />
        </button>
      </section>
      <section className="onboarding-guide" ref={guideRef} aria-labelledby="guide-title" tabIndex={-1}>
        <SkillGuide />
        {loginButton}
      </section>
    </main>
  )
}

export default OnboardingPage
