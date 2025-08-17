import React, { useEffect } from 'react'
import { IoTriangle, IoSquareSharp } from 'react-icons/io5'
import { MdCircle } from 'react-icons/md'
import { RiCalendar2Line, RiTimerLine, RiWifiOffFill, RiLoaderLine } from 'react-icons/ri'
import { PiDesktopTowerBold, PiGoogleChromeLogoBold } from 'react-icons/pi'
import { useLocation } from 'react-router-dom'
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar'
import GaugeCircle from '../onSite/OnSitePageSpeedInsights/GaugeCircle'

const getBulletClass = (score) => {
  if (score >= 0.9) return 'bullet-circle' // Green
  if (score >= 0.5) return 'bullet-square' // Yellow
  if (score < 0.5) return 'bullet-triangle' // Red
  return 'bullet-hollow-circle' // Informational
}

const DesktopView = ({ pageSpeedData }) => {
  const location = useLocation()
  //const pageSpeedData = location.state?.pageSpeedData
  const audits = pageSpeedData?.lighthouseResult?.audits || {}
  const time = pageSpeedData?.lighthouseResult?.fetchTime
  const imageUrl = pageSpeedData?.lighthouseResult.fullPageScreenshot.screenshot.data

  const inputTime = new Date(time)
  const formattedTime = inputTime.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })

  return (
    <div className="container my-4">
      <div className="row mb-4">
        {/** Progress Section */}
        <div className="col-md-6 col-12 d-flex flex-column align-items-center mb-md-0">
          <div className="gauge-circle-container d-flex  flex-column  mx-auto justify-content-center align-items-center">
            <GaugeCircle score={pageSpeedData.lighthouseResult.categories.performance.score || 0} />
            <h4 className="my-3">{pageSpeedData.lighthouseResult.categories.performance.title}</h4>
          </div>
          {/* <h3 className="text-center">Performance</h3> */}
          <p className="text-center text-muted">
            Values are estimated and may vary.<br/>
            <span className="text-primary fst-italic mb-0">
              The performance score is calculated directly from these metrics.
            </span>
            <span className="text-primary"> See calculator.</span>
          </p>
          <div className="d-flex flex-row mb-sm-2 justify-content-center mx-auto gap-5 w-75">
            <div className="bullet-container">
              <span className="bullet-triangle"></span> 0-49
            </div>
            <div className="bullet-container">
              <span className="bullet-square"></span> 50-89
            </div>

            <div className="bullet-container">
              <span className="bullet-circle"></span> 90-100
            </div>
          </div>
        </div>

        <div className="col-md-6 col-12 d-flex justify-content-center align-items-center  image-container">
          <img
            src={imageUrl}
            alt="Performance Screenshot"
            className="img-fluid page-img border rounded"
          />
        </div>
      </div>

      {/** Metrics Section */}
      <div className="metrics-section">
        <h4 className="ms-1">Metrics</h4>
        <div className="border rounded p-3">
          {/** Metric Rows */}
          <div className="row border-bottom mb-2 pb-2">
            <div className="col-md-6 col-12">
              <div className="metric-item">
                <div>
                  <span
                    className={`bullet ${getBulletClass(audits['first-contentful-paint']?.score)}`}
                  ></span>
                  <span className="metric-title ">{audits['first-contentful-paint']?.title}</span>
                </div>
                <div>
                  <h4 className="metric-value ms-4">
                    {audits['first-contentful-paint']?.displayValue}
                  </h4>
                </div>
              </div>
            </div>
            <div className="col-md-6 col-12">
              <div className="metric-item">
                <div>
                  <span
                    className={`bullet ${getBulletClass(audits['largest-contentful-paint']?.score)}`}
                  ></span>
                  <span className="metric-title ">{audits['largest-contentful-paint']?.title}</span>
                </div>
                <div>
                  <h4 className="metric-value ms-4">
                    {audits['largest-contentful-paint']?.displayValue}
                  </h4>
                </div>
              </div>
            </div>
          </div>

          <div className="row border-bottom mb-2 pb-2">
            <div className="col-md-6 col-12">
              <div className="metric-item">
                <div>
                  <span
                    className={`bullet ${getBulletClass(audits['total-blocking-time']?.score)}`}
                  ></span>
                  <span className="metric-title ">{audits['total-blocking-time']?.title}</span>
                </div>
                <div>
                  <h4 className="metric-value ms-4">
                    {audits['total-blocking-time']?.displayValue}
                  </h4>
                </div>
              </div>
            </div>
            <div className="col-md-6 col-12">
              <div className="metric-item">
                <div>
                  <span
                    className={`bullet ${getBulletClass(audits['cumulative-layout-shift']?.score)}`}
                  ></span>
                  <span className="metric-title ">{audits['cumulative-layout-shift']?.title}</span>
                </div>
                <div>
                  <h4 className="metric-value ms-4">
                    {audits['cumulative-layout-shift']?.displayValue}
                  </h4>
                </div>
              </div>
            </div>
          </div>

          <div className="row border-bottom ">
            <div className="col-md-12 col-12">
              <div className="metric-item">
                <div>
                  <span className={`bullet ${getBulletClass(audits['speed-index']?.score)}`}></span>
                  <span className="metric-title">{audits['speed-index']?.title}</span>
                </div>
                <div>
                  <h4 className="metric-value ms-4">{audits['speed-index']?.displayValue}</h4>
                </div>
              </div>
            </div>
          </div>

          {/** Footer Section */}
          <div
            className="d-flex flex-row flex-md-row gap-2 mt-2 px-2 pt-2"
            style={{
              backgroundColor: '#004a6512',
              borderRadius: '6px',
              flexWrap: 'wrap',
              overflow: 'hidden',
            }}
          >
            <div className="flex-grow-1">
              <p>
                <RiCalendar2Line size={15} /> Captured at {formattedTime}
              </p>
              <p>
                <RiTimerLine size={15} /> Initial page load
              </p>
            </div>
            <div className="flex-grow-1">
              <p>
                <PiDesktopTowerBold size={15} /> Emulated Moto G Power with Lighthouse 12.0.0
              </p>
              <p>
                <RiWifiOffFill size={15} /> Custom throttling
              </p>
            </div>
            <div className="flex-grow-1">
              <p >
                <RiLoaderLine size={15} /> Single page session
              </p>
              <p>
                <PiGoogleChromeLogoBold size={15} /> Using HeadlessChromium 127.0.6533.119 with lr
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DesktopView
