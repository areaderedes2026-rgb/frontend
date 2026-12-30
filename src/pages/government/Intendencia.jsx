import { Link } from 'react-router-dom'
import { GovernmentPage, GovSection, Leader } from '../../components/government/GovernmentParts.jsx'
import { WorksGrid } from '../../components/works/WorkCard.jsx'
import { useWorks } from '../../hooks/useWorks.js'
import { ROUTES } from '../../utils/constants.js'

const MAX_WORKS = 3

function CityWorks() {
  const { works } = useWorks()
  if (!works.length) return null
  return (
    <GovSection
      id="obras-intendencia"
      title="Obras en la ciudad"
      action={
        <Link to={ROUTES.works} className="nt-btn ob-btn--line">
          Todas las obras
        </Link>
      }
    >
      <WorksGrid works={works.slice(0, MAX_WORKS)} />
    </GovSection>
  )
}

export function Intendencia() {
  return (
    <GovernmentPage page="intendencia">
      {({ person, contacts, axes }) => (
        <>
          {person ? (
            <Leader person={person} tag="Intendencia" contacts={contacts}>
              <Link to={ROUTES.areas} className="nt-btn nt-btn--ink">
                Ver las áreas municipales
              </Link>
              <Link to={ROUTES.atencionCiudadano} className="nt-btn ob-btn--line">
                Hacer una consulta
              </Link>
            </Leader>
          ) : null}
          {axes.length ? (
            <GovSection id="ejes" title="Ejes de gestión">
              <ol className="go-axes">
                {axes.map((axis) => (
                  <li key={axis} className="nt-c">
                    {axis}
                  </li>
                ))}
              </ol>
            </GovSection>
          ) : null}
          <CityWorks />
        </>
      )}
    </GovernmentPage>
  )
}
