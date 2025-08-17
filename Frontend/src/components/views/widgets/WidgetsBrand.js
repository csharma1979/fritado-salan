import React, { useState, useEffect } from 'react'
import PropTypes from 'prop-types'
import { CWidgetStatsD, CRow, CCol } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cibFacebook, cibLinkedin, cibTwitter, cilCalendar ,cibReddit } from '@coreui/icons'
import { CChart } from '@coreui/react-chartjs'
import { fetchBlogCount } from '../../services/BlogTopicApi'
import { Link } from 'react-router-dom'

const WidgetsBrand = (props) => {
  const chartOptions = {
    elements: {
      line: {
        tension: 0.4,
      },
      point: {
        radius: 0,
        hitRadius: 10,
        hoverRadius: 4,
        hoverBorderWidth: 3,
      },
    },
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      x: {
        display: false,
      },
      y: {
        display: false,
      },
    },
  }
  const [blogCounts, setBlogCounts] = useState({
    approvedBlogs: 0,
    publishedBlogs: 0,
    pendingBlogs: 0,
    linkedinApprovedBlogs: 0,
    linkedinPublishedBlogs: 0,
    linkedinPendingBlogs: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const loadBlogCounts = async () => {
      setLoading(true)
      setError(null)
      try {
        const response = await fetchBlogCount()

        const {
          ApprovedBlogs,
          PendingBlogs,
          PublishedBlogs,
          LinkedinApprovedBlogs,
          LinkedinPendingBlogs,
          LinkedinPublishedBlogs,
        } = response.data

        // Merge new counts into the existing state
        setBlogCounts((prevCounts) => ({
          ...prevCounts,
          approvedBlogs: ApprovedBlogs || 0,
          publishedBlogs: PublishedBlogs || 0,
          pendingBlogs: PendingBlogs || 0,
          linkedinApprovedBlogs: LinkedinApprovedBlogs || 0,
          linkedinPublishedBlogs: LinkedinPublishedBlogs || 0,
          linkedinPendingBlogs: LinkedinPendingBlogs || 0,
        }))
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    loadBlogCounts()
  }, [])
  return (
    <CRow className={props.className} xs={{ gutter: 4 }}>
      <CCol sm={6} xl={4} xxl={3}>
        <Link to="/social-media-automation">
          <CWidgetStatsD
            color="warning"
            {...(props.withCharts && {
              chart: (
                <CChart
                  className="position-absolute w-100 h-100"
                  type="line"
                  data={{
                    labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July'],
                    datasets: [
                      {
                        backgroundColor: 'rgba(255,255,255,.1)',
                        borderColor: 'rgba(255,255,255,.55)',
                        pointHoverBackgroundColor: '#fff',

                        borderWidth: 2,
                        data: [35, 23, 56, 22, 97, 23, 64],
                        fill: true,
                      },
                    ],
                  }}
                  options={chartOptions}
                />
              ),
            })}
            icon={<CIcon icon={cilCalendar} height={52} className="my-4 text-white" />}
            values={[
              { title: 'Approved', value: blogCounts.approvedBlogs || '0' },
              { title: 'Published', value: blogCounts.publishedBlogs || '0' },
              { title: 'Pending', value: blogCounts.pendingBlogs || '0' },
            ]}
          />
        </Link>
      </CCol>

      <CCol sm={6} xl={4} xxl={3}>
        <Link to="/social-media-automation">
          <CWidgetStatsD
            {...(props.withCharts && {
              chart: (
                <CChart
                  className="position-absolute w-100 h-100"
                  type="line"
                  data={{
                    labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July'],
                    datasets: [
                      {
                        backgroundColor: 'rgba(255,255,255,.1)',
                        borderColor: 'rgba(255,255,255,.55)',
                        pointHoverBackgroundColor: '#fff',
                        borderWidth: 2,
                        data: [78, 81, 80, 45, 34, 12, 40],
                        fill: true,
                      },
                    ],
                  }}
                  options={chartOptions}
                />
              ),
            })}
            icon={<CIcon icon={cibLinkedin} height={52} className="my-4 text-white" />}
            values={[
              { title: 'Approved', value: blogCounts.linkedinApprovedBlogs || '0' },
              { title: 'Published', value: blogCounts.linkedinPublishedBlogs || '0' },
              { title: 'Pending', value: blogCounts.linkedinPendingBlogs || '0' },
            ]}
            style={{
              '--cui-card-cap-bg': '#4875b4',
            }}
          />
        </Link>
      </CCol>

      <CCol sm={6} xl={4} xxl={3}>
        <CWidgetStatsD
          {...(props.withCharts && {
            chart: (
              <CChart
                className="position-absolute w-100 h-100"
                type="line"
                data={{
                  labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July'],
                  datasets: [
                    {
                      backgroundColor: 'rgba(255,255,255,.1)',
                      borderColor: 'rgba(255,255,255,.55)',
                      pointHoverBackgroundColor: '#fff',
                      borderWidth: 2,
                      data: [65, 59, 84, 84, 51, 55, 40],
                      fill: true,
                    },
                  ],
                }}
                options={chartOptions}
              />
            ),
          })}
          icon={<CIcon icon={cibFacebook} height={52} className="my-4 text-white" />}
          values={[
            { title: 'Approved', value: '0' },
            { title: 'Published', value: '0' },
            { title: 'Pending', value: '0' },
          ]}
          style={{
            '--cui-card-cap-bg': '#3b5998',
          }}
        />
      </CCol>

      <CCol sm={6} xl={4} xxl={3}>
        <CWidgetStatsD
          {...(props.withCharts && {
            chart: (
              <CChart
                className="position-absolute w-100 h-100"
                type="line"
                data={{
                  labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July'],
                  datasets: [
                    {
                      backgroundColor: 'rgba(255,255,255,.1)',
                      borderColor: 'rgba(255,255,255,.55)',
                      pointHoverBackgroundColor: '#fff',
                      borderWidth: 2,
                      data: [65, 59, 84, 84, 51, 55, 40],
                      fill: true,
                    },
                  ],
                }}
                options={chartOptions}
              />
            ),
          })}
          icon={<CIcon icon={cibReddit} height={52} className="my-4 text-white" />}
          values={[
            { title: 'Approved', value: '0' },
            { title: 'Published', value: '0' },
            { title: 'Pending', value: '0' },
          ]}
          style={{
            '--cui-card-cap-bg': '#FF4500',
          }}
        />
      </CCol>
    </CRow>
  )
}

WidgetsBrand.propTypes = {
  className: PropTypes.string,
  withCharts: PropTypes.bool,
}

export default WidgetsBrand
