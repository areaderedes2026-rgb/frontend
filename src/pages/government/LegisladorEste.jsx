import { useState } from 'react'
import { GovernmentPage, GovSection, Leader, LongText } from '../../components/government/GovernmentParts.jsx'
import { ProjectsChart } from '../../components/government/ProjectsChart.jsx'

const FIRST_LAWS = 6

function Laws({ groups }) {
  const [all, setAll] = useState(groups.length <= FIRST_LAWS + 1)
  return (
    <>
      <ul className="go-laws">
        {(all ? groups : groups.slice(0, FIRST_LAWS)).map((group) => (
          <li key={group.id} className="nt-c">
            <h3>
              {group.labels.map((label, i) => (
                <span key={i} className="go-law">
                  {label}
                </span>
              ))}
            </h3>
            {group.body ? <p>{group.body}</p> : null}
          </li>
        ))}
      </ul>
      {all ? null : (
        <button type="button" className="nt-btn ob-btn--line ar-all" onClick={() => setAll(true)}>
          Ver todas las leyes ({groups.length})
        </button>
      )}
    </>
  )
}

export function LegisladorEste() {
  return (
    <GovernmentPage page="legislador">
      {({ person, contacts, projects, commissions, laws }) => (
        <>
          {person ? <Leader person={person} tag="Legislatura de Tucumán" contacts={contacts} /> : null}
          {projects.years.length || projects.fileUrl ? (
            <GovSection id="proyectos" title={projects.title} intro={projects.intro}>
              <ProjectsChart projects={projects} />
            </GovSection>
          ) : null}
          {commissions.items.length ? (
            <GovSection id="comisiones" title={commissions.title} intro={commissions.intro}>
              <ul className="go-coms">
                {commissions.items.map((item) => (
                  <li key={item.id} className="nt-c go-com">
                    {item.role ? <span className={`nt-lbl ${/^president/i.test(item.role) ? 'nt-lbl--obras' : 'nt-lbl--inst'}`}>{item.role}</span> : null}
                    <h3>{item.name}</h3>
                    {item.holder ? <p className="go-role">{item.holder}</p> : null}
                    {item.detail ? <LongText text={item.detail} about={item.name} /> : null}
                  </li>
                ))}
              </ul>
            </GovSection>
          ) : null}
          {laws.groups.length ? (
            <GovSection id="leyes" title={laws.title} intro={laws.intro}>
              <Laws groups={laws.groups} />
            </GovSection>
          ) : null}
        </>
      )}
    </GovernmentPage>
  )
}
