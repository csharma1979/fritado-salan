import React from 'react'
import { PiPlugsConnectedDuotone } from 'react-icons/pi'
import { BsFileEarmarkCodeFill } from 'react-icons/bs'

import { useNavigate, useLocation } from 'react-router-dom'

import { LiaWordpress } from 'react-icons/lia'
import Breadcrumb from '../../../common/BreadCrumb'
import PageTitle from '../../../common/PageTitle'
import useWordPressIntegration from '../../ConnectionHooks/WebsiteConnect/useWordpressIntegration'

const WordPressIntegration = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const { webhookStatus, loading, errorMessage, handleButtonClick } = useWordPressIntegration(
    location,
    navigate,
  )

  const instructions = [
    {
      title: 'Download the Plugin: ',
      label: `Go to the plugin's website or the WordPress Plugin Repository and download the plugin's zip file to your computer.`,
    },
    {
      title: 'Upload the Plugin: ',
      label: `In the WordPress Admin Panel, go to "Plugins" > "Add New" and click the "Upload Plugin" button at the top`,
    },
    {
      title: 'Choose the File: ',
      label: `Click "Choose File", select the plugin's zip file from your computer, and then click "Install Now".`,
    },
    {
      title: 'Activate the Plugin:',
      label: `Once the upload and installation are complete, click "Activate Plugin".`,
    },
  ]
  return (
    <div className="container-fluid">
      <div className="inside-page-header">
        <PageTitle Icon={LiaWordpress} PageTitle="Wordpress Integration" />

        <div className="breadcrumb-margin  mt-md-0">
          <Breadcrumb />
        </div>
      </div>
      <div className="container">
        <div className="bg-white page-height p-4">
          <div className="d-flex flex-column flex-md-row gap-2">
            {/* App details */}
            <div className="m-3 flex-grow-1 border rounded inside-page-bg">
              <div className="p-4">
                <h3>Instructions</h3>
                <ul>
                  {instructions.map((rule, index) => (
                    <li key={index} style={{ listStyle: 'square' }}>
                      <strong>{rule.title} </strong> {rule.label}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            {/* Valid oauth redirect uri */}
            <div className="m-3 flex-grow-1 border rounded inside-page-bg">
              <div className="p-4">
                <p className="fs-6 text-center">
                  <strong>Download plugin and upload in your WP Admin</strong>
                </p>
                <div className="d-flex flex-column mx-auto justify-content-center align-items-center mt-5">
                  <span className="">
                    <a href="/Fritado-WordPress-Integration-Kit.zip" download>
                      <BsFileEarmarkCodeFill size={90} color="#f48122" />
                    </a>
                  </span>
                  <p className="mt-2 fs-6">WordPress Plugin</p>
                </div>

                <div className="d-flex mx-auto justify-content-center">
                  <button
                    className=" btn-db m-0 mb-2"
                    disabled={webhookStatus === 'active'}
                    style={{
                      color: webhookStatus === 'active' ? 'white' : '',
                      backgroundColor: webhookStatus === 'active' ? 'green' : '',
                      cursor: loading ? 'not-allowed' : 'pointer',
                    }}
                    onClick={handleButtonClick}
                  >
                    <span className="pe-2">
                      <PiPlugsConnectedDuotone size={20} />
                    </span>

                    {loading ? (
                      <div className="custom-loader"></div>
                    ) : webhookStatus === 'active' ? (
                      'Connected'
                    ) : (
                      'Connect'
                    )}
                  </button>
                </div>

                {webhookStatus === 'inactive' && errorMessage && (
                  <h6 className="text-danger text-center mt-3">{errorMessage}</h6>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WordPressIntegration
