import React from 'react'
import { RiCalendar2Line, RiTimerLine, RiWifiOffFill, RiLoaderLine } from 'react-icons/ri'
import { PiDesktopTowerBold, PiGoogleChromeLogoBold } from 'react-icons/pi'
import GaugeCircle from '../onSite/OnSitePageSpeedInsights/GaugeCircle'
const getBulletClass = (score) => {
  if (score >= 0.9) return 'bullet-circle' // Green
  if (score >= 0.5) return 'bullet-square' // Yellow
  if (score < 0.5) return 'bullet-triangle' // Red
  return 'bullet-hollow-circle' // Informational
}

const MobileView = ({ pageSpeedData }) => {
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
  console.log('Mobile view', pageSpeedData)
  return (
    <div className="container my-4">
    <div className="row mb-4">
      {/** Progress Section */}
      <div className="col-md-6 d-flex flex-column align-items-center">
        <div className="gauge-circle-container d-flex  flex-column  mx-auto justify-content-center align-items-center">
          <GaugeCircle score={pageSpeedData.lighthouseResult.categories.performance.score || 0} />
          <h4 className="my-3">{pageSpeedData.lighthouseResult.categories.performance.title}</h4>
        </div>
        {/* <h3 className="text-center">Performance</h3> */}
        <p className="text-center text-muted">
          Values are estimated and may vary.{' '}
          <span className="text-primary">The performance score is calculated </span>
          directly from these metrics.
          <span className="text-primary"> See calculator.</span>
        </p>
        <div className="d-flex justify-content-center mx-auto gap-5 w-75">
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

      <div className="col-md-6 d-flex justify-content-center align-items-center">
        <img
          src={imageUrl}
          alt="Performance Screenshot"
          className="img-fluid page-img border rounded"
        />
      </div>
    </div>

    {/** Metrics Section */}
    <div className="metrics-section">
      <h6>Metrics</h6>
      <div className="border rounded p-3">
        {/** Metric Rows */}
        <div className="row border-bottom mb-2 pb-2">
          <div className="col-md-6">
            <div className="metric-item">
              <div>
                <span
                  className={`bullet ${getBulletClass(audits['first-contentful-paint']?.score)}`}
                ></span>
                <span className="metric-title ">
                  {audits['first-contentful-paint']?.title}
                </span>
              </div>
              <div>
                <h4 className="metric-value ms-4">
                  {audits['first-contentful-paint']?.displayValue}
                </h4>
              </div>
            </div>
          </div>
          <div className="col-md-6">
            <div className="metric-item">
              <div>
                <span
                  className={`bullet ${getBulletClass(audits['largest-contentful-paint']?.score)}`}
                ></span>
                <span className="metric-title ">
                  {audits['largest-contentful-paint']?.title}
                </span>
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
          <div className="col-md-6">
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
          <div className="col-md-6">
            <div className="metric-item">
              <div>
                <span
                  className={`bullet ${getBulletClass(audits['cumulative-layout-shift']?.score)}`}
                ></span>
                <span className="metric-title ">
                  {audits['cumulative-layout-shift']?.title}
                </span>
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
          <div className="col-md-12">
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
        <div className="row mt-4">
          <div className="col-md-4">
            <p>
              <RiCalendar2Line size={15} /> Captured at {formattedTime}
            </p>
            <p>
              <RiTimerLine size={15} /> Initial page load
            </p>
          </div>
          <div className="col-md-4">
            <p>
              <PiDesktopTowerBold size={15} /> Emulated Moto G Power with Lighthouse 11.4.0
            </p>
            <p>
              <RiWifiOffFill size={15} /> Custom throttling
            </p>
          </div>
          <div className="col-md-4">
            <p>
              <RiLoaderLine size={15} /> Single page load
            </p>
            <p>
              <PiGoogleChromeLogoBold size={15} /> Using HeadlessChromium 121.0.6167.85 with lr
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
  )
}

export default MobileView
