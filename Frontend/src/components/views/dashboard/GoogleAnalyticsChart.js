import React, { useState, useEffect } from 'react'
import { Line } from 'react-chartjs-2'
import { Link } from 'react-router-dom'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  LineElement,
  CategoryScale,
  LinearScale,
} from 'chart.js'
import {
  getAnalyticsDataReporting,
  getActiveUsersLast30Minutes,
} from '../../services/ConnectWebsite/googleAnaytics'
ChartJS.register(Title, Tooltip, Legend, LineElement, CategoryScale, LinearScale)
import { CRow, CCol } from '@coreui/react'
const GoogleAnalyticsChart = () => {
  const [selectedField, setSelectedField] = useState('views')
  const [analyticsData, setAnalyticsData] = useState([])
  const [totals, setTotals] = useState({})
  const [isDataAvailable, setIsDataAvailable] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { formattedData, totals } = await getAnalyticsDataReporting('7daysAgo', 'today')

        if (formattedData && formattedData.length > 0) {
          setAnalyticsData(formattedData)
          setTotals(totals)
          setIsDataAvailable(true)
        } else {
          setIsDataAvailable(false)
        }
      } catch (error) {
        console.error('Failed to fetch analytics data', error)
        setIsDataAvailable(false)
      }
    }

    fetchData()
  }, [])

  const chartData = {
    labels: analyticsData?.map((data) => data.date) || [],
    datasets: [
      {
        label: selectedField,
        data: analyticsData?.map((data) => data[selectedField]) || [],
        borderColor: 'rgba(75, 192, 192, 1)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        borderWidth: 2,
      },

      {
        label: 'New Users',
        data: analyticsData?.map((data) => data.newUsers) || [],
        borderColor: 'rgba(245, 99, 9, 0.83)',
        backgroundColor: 'rgba(255, 135, 10, 0.43)',
        borderWidth: 2,
      },
      {
        label: 'Total Users',
        data: analyticsData?.map((data) => data.totalUsers) || [],
        borderColor: 'rgba(0, 55, 255, 0.89)',
        backgroundColor: 'rgba(0, 55, 255, 0.32)',
        borderWidth: 2,
      },
      {
        label: 'Views per Person',
        data: analyticsData?.map((data) => data.viewsPerPerson) || [],
        borderColor: 'rgba(89, 180, 3, 0.99)',
        backgroundColor: 'rgba(89, 180, 3, 0.36)',
        borderWidth: 2,
      },
      {
        label: 'Average Session Duration',
        data: analyticsData?.map((data) => data.avgSessionDuration) || [],
        borderColor: 'rgba(202, 12, 12, 0.56)',
        backgroundColor: 'rgba(202, 12, 12, 0.29)',
        borderWidth: 2,
      },
      {
        label: 'Bounce Rate',
        data: analyticsData?.map((data) => data.bounceRate) || [],
        borderColor: 'rgba(250, 192, 10, 1)',
        backgroundColor: 'rgba(250, 192, 10, 0.4)',
        borderWidth: 2,
      },
    ],
  }
  const handleFieldClick = (field) => {
    setSelectedField(field)
  }

  return (
    <div style={{ position: 'relative' }}>
      {!isDataAvailable && (
        <div className="analytics-disable">
          <Link to="/connect/connect-analytics">
            <button className="btn-db">Connect analytics</button>
          </Link>
        </div>
      )}
      <div className="my-3">
        {analyticsData && (
          <div
            className={`chart-container ${!isDataAvailable ? 'blur-chart' : ''}`}
            style={{ width: '100%', margin: '0 auto' }}
          >
            <Line data={chartData} options={{ maintainAspectRatio: true }} />
          </div>
        )}
      </div>

      <div className="analytics-summary mt-5">
        <CRow className="g-3">
          <CCol xs={6} md={2}>
            <div className="analytics-item" onClick={() => handleFieldClick('views')}>
              <span className="text-label">Total</span>
              <span className="text-value">Views</span>
              <h6 className="analytics-value">{totals.totalViews?.toFixed(2)}</h6>
            </div>
          </CCol>
          <CCol xs={6} md={2}>
            <div className="analytics-item" onClick={() => handleFieldClick('newUsers')}>
              <span className="text-label">New</span>
              <span className="text-value">Users</span>
              <h6 className="analytics-value">{totals.totalNewUsers?.toFixed(2)}</h6>
            </div>
          </CCol>
          <CCol xs={6} md={2}>
            <div className="analytics-item" onClick={() => handleFieldClick('totalUsers')}>
              <span className="text-label">Total</span>
              <span className="text-value">Users</span>
              <h6 className="analytics-value">{totals.totalUsers?.toFixed(2)}</h6>
            </div>
          </CCol>
          <CCol xs={6} md={2}>
            <div className="analytics-item" onClick={() => handleFieldClick('viewsPerPerson')}>
              <span className="text-label">Views</span>
              <span className="text-value">per Person</span>
              <h6 className="analytics-value">{totals.avgViewsPerPerson?.toFixed(2)}</h6>
            </div>
          </CCol>
          <CCol xs={6} md={2}>
            <div className="analytics-item" onClick={() => handleFieldClick('avgSessionDuration')}>
              <span className="text-label">Average</span>
              <span className="text-value">Session Duration</span>
              <h6 className="analytics-value">{totals.avgSessionDuration?.toFixed(2)}</h6>
            </div>
          </CCol>
          <CCol xs={6} md={2}>
            <div className="analytics-item" onClick={() => handleFieldClick('bounceRate')}>
              <span className="text-label">Bounce</span>
              <span className="text-value">Rate</span>
              <h6 className="analytics-value">{totals.avgBounceRate?.toFixed(2)}%</h6>
            </div>
          </CCol>
        </CRow>
      </div>
      <style>
        {`
          .blur-chart {
            filter: blur(5px);
          }
        `}
      </style>
    </div>
  )
}
export default GoogleAnalyticsChart
