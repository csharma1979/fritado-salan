import React, { useState } from 'react'
import AuditItem from './PageSpeedAuditGrid'
import DesktopView from '../../on-boarding/DesktopView'
import Spinner from '../../common/Spinner'
import { FaEllipsisV } from 'react-icons/fa'

const PageSpeedCardDesktop = ({ desktopData, fetchData, loading }) => {
  const [filter, setFilter] = useState('ALL')
  const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false)

  const filterAudits = (audit) => {
    if (filter === 'ALL') return true

    const metricSavingsExists = audit.metricSavings && audit.metricSavings[filter]
    if (
      filter === 'FCP' &&
      ((audit.details && audit.details.type === 'opportunity') || metricSavingsExists)
    )
      return true
    if (
      filter === 'LCP' &&
      ((audit.details && audit.details.type === 'opportunity') || metricSavingsExists)
    )
      return true
    if (
      filter === 'TBT' &&
      ((audit.details && audit.details.type === 'table') || metricSavingsExists)
    )
      return true
    if (
      filter === 'CLS' &&
      ((audit.details && audit.details.type === 'table') || metricSavingsExists)
    )
      return true

    return false
  }
  const groupAuditsByCategory = (audits) => {
    const grouped = {
      Passed: [], // Category for passed audits
      Others: {}, // Other categories
    }

    for (const auditId in audits) {
      const audit = audits[auditId]

      if (audit.score === 1) {
        grouped.Passed.push(audit)
      } else {
        const category = audit.group || 'GENERAL'
        if (!grouped.Others[category]) {
          grouped.Others[category] = []
        }
        grouped.Others[category].push(audit)
      }
    }

    return grouped
  }

  return (
    <div className="container bg-white ">
      <div className="page-height">
        {desktopData ? <DesktopView pageSpeedData={desktopData} /> : ''}

        <div className="filter-tab  d-flex  flex-column align-items-center  my-2 gap-2 p-3">
         {desktopData &&  <div className="d-flex flex-row align-items-center">
            <div className="filter-title">Show audits relevant to: </div>
            {/* 3-dots icon for small screens */}
            <div
              className="filter-menu-icon"
              onClick={() => setIsFilterMenuOpen(!isFilterMenuOpen)}
            >
              <FaEllipsisV size={20} />
            </div>

            <div className={`filter-options  ${isFilterMenuOpen ? 'show' : ''}`}>
              {['ALL', 'FCP', 'LCP', 'TBT', 'CLS'].map((f) => (
                <span
                  key={f}
                  onClick={() => {
                    setFilter(f)
                    setIsFilterMenuOpen(false)
                  }}
                  className={`tab ${filter === f ? 'active' : 'inactive'}`}
                  style={{
                    cursor: 'pointer',
                    backgroundColor: filter === f ? 'rgb(73, 146, 173)' : 'transparent',
                    color: filter === f ? 'white' : 'black',
                  }}
                >
                  {f}
                </span>
              ))}
            </div>
          </div>}
          <div className="">
            {!desktopData && (
              <div className=" d-flex flex-column  justify-content-center align-items-center page-height">
                <h3 className="text-center lh-base">Click "Analyze" to Scan Your Website</h3>

                <p className="text-center">
                  Instantly analyze your site's speed, SEO, and on-site optimization in one click.{' '}
                </p>
                <button className="btn-db my-0" onClick={fetchData} disabled={loading}>
                  {loading ? 'Analysing...' : 'Analyse'}
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="">
          {loading ? (
            <Spinner />
          ) : (
            desktopData && (
              <>
                {/* Display Passed Audits */}
                {groupAuditsByCategory(desktopData.lighthouseResult.audits).Passed.length > 0 && (
                  <div>
                    <h4 className="ms-4 fw-bold">PASSED AUDITS</h4>
                    {groupAuditsByCategory(desktopData.lighthouseResult.audits)
                      .Passed.filter(filterAudits)
                      .map((audit) => (
                        <div key={audit.id} className="audit-item audit-passed">
                          <AuditItem audit={audit} />
                        </div>
                      ))}
                  </div>
                )}

                {/* Display other grouped audits */}
                {Object.entries(
                  groupAuditsByCategory(desktopData.lighthouseResult.audits).Others,
                ).map(([category, audits]) => (
                  <div key={category}>
                    <h4 className="ms-2 fw-bold">{category}</h4>
                    {audits.filter(filterAudits).map((audit) => (
                      <div
                        key={audit.id}
                        className={`audit-item ${audit.score === 0 ? 'audit-failed' : ''}`}
                      >
                        <AuditItem audit={audit} />
                      </div>
                    ))}
                  </div>
                ))}
              </>
            )
          )}
        </div>
      </div>
    </div>
  )
}

export default PageSpeedCardDesktop
