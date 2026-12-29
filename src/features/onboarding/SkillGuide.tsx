import githubIcon from '../../assets/github.svg'
import Icon from '../../components/Icon.tsx'
import './SkillGuide.css'

function SkillGuide() {
  return (
    <div className="skill-guide">
      <div>
        <h2 id="guide-title">팀의 코딩 규칙이<br />리뷰에 반영되기까지</h2>
        <ol className="skill-guide-steps">
          <li>
            <h3>프로젝트별로 SKILL 모으기</h3>
            <p>GitHub 저장소를 Ranch에 연결하고 팀의 코드 스타일과 테스트 규칙을 모아요.</p>
          </li>
          <li>
            <h3>바뀐 규칙을 개발 환경에 적용하기</h3>
            <p>팀원이 SKILL을 수정하면 무엇이 왜 바뀌었는지 확인하고, 내 AI 코딩 도구에도 반영할 수 있어요.</p>
          </li>
          <li>
            <h3>코드 리뷰에서 놓친 규칙 찾기</h3>
            <p>Pull Request를 열면 Skillherd가 팀의 SKILL을 기준으로 코드를 확인하고 수정안을 제안해요.</p>
          </li>
        </ol>
      </div>
      <figure className="skill-guide-example">
        <figcaption>
          <Icon name="file" size={18} />
          ui-copy / SKILL.md
        </figcaption>
        <div className="skill-guide-rule">
          <h3>버튼 문구</h3>
          <p>버튼에는 실행할 동작을 구체적으로 적습니다.</p>
        </div>
        <div className="skill-guide-review">
          <h3>
            <img src={githubIcon} alt="" />
            코드 리뷰 예시
          </h3>
          <code>
            <del>− &lt;button&gt;확인&lt;/button&gt;</del>
            <ins>+ &lt;button&gt;Ranch 생성&lt;/button&gt;</ins>
          </code>
        </div>
      </figure>
    </div>
  )
}

export default SkillGuide
