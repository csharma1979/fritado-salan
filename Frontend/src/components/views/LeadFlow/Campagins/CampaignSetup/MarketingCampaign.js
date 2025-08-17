import React, { useState, useEffect } from 'react'
import CampaignSection from './CampaignSection'
import RecipientsModal from './RecipientsModal'
import SubjectModal from './SubjectModal'
import { IoMdArrowBack } from 'react-icons/io'
import { useNavigate } from 'react-router-dom'
import PreviewAndTest from './PreviewAndTest'
import SchedulePanel from './SchedulePanel'
import EmailTemplateModal from './EmailTemplateModal'
import {
  getCampaign,
  generateEmailTemplate,
} from '../../../../services/LeadService/CampaignService'
import { getActiveEmail } from '../../../../services/EmailService/EmailServices'
import { useSelector } from 'react-redux'
import UpgradePlanModal from '../../UpgradePlanModal'

const MarketingCampaign = () => {
  const navigate = useNavigate()
  const campaignId = localStorage.getItem('campaignId')
  const [showRecipientsModal, setShowRecipientsModal] = useState(false)
  const [selectedLists, setSelectedLists] = useState([])
  const [showSubjectModal, setShowSubjectModal] = useState(false)
  const [showPreviewModal, setShowPreviewModal] = useState(false)
  const [showSchedulePanel, setShowSchedulePanel] = useState(false)
  const [showEmailModal, setShowEmailModal] = useState(false)
  const [emailSubject, setEmailSubject] = useState('')
  const [leadPrompt, setLeadPrompt] = useState('')
  const [emailTemplate, setEmailTemplate] = useState('')
  const [activeEmail, setActiveEmail] = useState('')
  const [campaignName, setCampaignName] = useState('')
  const [campaignScheduleTime, setCampaignScheduleTime] = useState({})
  const user = useSelector((state) => state.auth.user)
  const paymentDetails = useSelector((state) => state.auth.paymentDetails)
  const [showPayPal, setShowPayPal] = useState(false)
  const [showUpgradeModal, setShowUpgradeModal] = useState(false)

  const isSenderComplete = !!activeEmail?.email
  const isRecipientsComplete = !!leadPrompt?.trim() || !!selectedLists
  const isEmailSubject = !!emailSubject
  const isEmailTemplate = !!emailTemplate

  const canSchedule = isSenderComplete && isRecipientsComplete && isEmailSubject && isEmailTemplate

  useEffect(() => {
    const fetchPrompt = async () => {
      if (!campaignId) return

      try {
        const campaign = await getCampaign(campaignId)

        setSelectedLists(campaign?.campaignRecipientsLists)

        setCampaignScheduleTime(campaign?.schedule)
        setCampaignName(campaign?.campaignName)
        setLeadPrompt(campaign?.data)
        setEmailSubject(campaign?.emailSubject)
        setEmailTemplate(campaign?.emailTemplate || '')
      } catch (err) {
        console.error('Failed to load prompt:', err)
      }
    }

    fetchPrompt()
  }, [campaignId])

  const handleStartDesigning = async () => {
    if (!emailTemplate?.trim()) {
      try {
        const generatedTemplate = await generateEmailTemplate(campaignId)
        if (generatedTemplate) {
          setEmailTemplate(generatedTemplate)
        }
      } catch (err) {
        console.error('Error generating email template:', err)
      }
    }
    setShowEmailModal(true)
  }

  const handleBack = () => {
    localStorage.removeItem('campaignId')
    navigate('/lead-flow')
  }
  const handleManageSender = () => {
    navigate('/connect/connect-email')
  }

  const handleFetchActiveEmail = async () => {
    const data = await getActiveEmail()

    setActiveEmail(data?.userActiveEmail)
  }

  useEffect(() => {
    handleFetchActiveEmail()
  }, [])

  const handleScheduleClick = () => {
    if (['Basic', 'Free Forever'].includes(paymentDetails?.activePlan)) {
      setShowUpgradeModal(true)
    } else {
      setShowSchedulePanel(true)
    }
  }

  const handleShowPayment = () => {
    setShowPayPal(true)
  }

  const handlePaymentSuccess = () => {
    setShowUpgradeModal(false)
    navigate('/billing-and-plan')
  }

  return (
    <div className="container bg-white py-4">
      <div className="d-flex flex-row align-items-center justify-content-between mb-4">
        <div className="d-flex flex-row gap-2">
          <span onClick={handleBack}>
            <IoMdArrowBack size={18} />
          </span>
          <h3>{campaignName}</h3>
        </div>
        <div className="d-flex flex-row gap-2">
          <button className="btn-db my-0" onClick={() => setShowPreviewModal(true)}>
            Preview & Test
          </button>
          <button
            className="btn-db my-0"
            onClick={handleScheduleClick}
            // onClick={() => setShowSchedulePanel(true)}
            disabled={!canSchedule}
          >
            Schedule
          </button>
        </div>
      </div>
      <div className="page-height rounded border  p-3 overflow-hidden">
        <CampaignSection
          title="Sender"
          description={
            activeEmail?.email ? (
              <>
                <strong>
                  {activeEmail?.firstName} {activeEmail?.lastName}
                </strong>{' '}
                &middot; {activeEmail?.email}
              </>
            ) : (
              'No email linked. Please add one to continue'
            )
          }
          buttonLabel="Manage sender"
          completed={isSenderComplete}
          onClick={handleManageSender}
        />
        <CampaignSection
          title="Recipients"
          description="The people who receive your campaign"
          buttonLabel="Add recipients"
          initialPrompt={leadPrompt}
          completed={isRecipientsComplete}
          onClick={() => setShowRecipientsModal(true)}
        />
        <CampaignSection
          title="Subject"
          description="Add a subject line for this campaign."
          buttonLabel="Add subject"
          completed={isEmailSubject}
          initalEmailSubject={emailSubject}
          onClick={() => setShowSubjectModal(true)}
        />
        <CampaignSection
          title="Email template"
          description="Create your email content."
          buttonLabel="Start designing"
          completed={isEmailTemplate}
          initialEmailTemplate={emailTemplate}
          onClick={handleStartDesigning}
        />
      </div>

      <RecipientsModal
        show={showRecipientsModal}
        handleClose={() => setShowRecipientsModal(false)}
        campaignId={campaignId}
        initialPrompt={leadPrompt}
        onSave={(prompt) => {
          setLeadPrompt(prompt)
        }}
        selectedLists={selectedLists}
        onListSelectionChange={(lists) => setSelectedLists(lists)}
      />
      <SubjectModal
        show={showSubjectModal}
        handleClose={() => setShowSubjectModal(false)}
        campaignId={campaignId}
        initalEmailSubject={emailSubject}
        senderName={activeEmail?.firstName + ' ' + activeEmail?.lastName}
        onSave={(subject) => {
          setEmailSubject(subject)
        }}
      />
      <EmailTemplateModal
        show={showEmailModal}
        campaignId={campaignId}
        handleClose={() => setShowEmailModal(false)}
        initialEmailTemplate={emailTemplate}
      />
      <PreviewAndTest
        show={showPreviewModal}
        handleClose={() => setShowPreviewModal(false)}
        campaignId={campaignId}
        sender={activeEmail?.email}
        initalEmailSubject={emailSubject}
        initialEmailTemplate={emailTemplate}
      />
      <SchedulePanel
        show={showSchedulePanel}
        onClose={() => setShowSchedulePanel(false)}
        folderName={campaignName}
        additionalFolders={selectedLists}
      />

      <UpgradePlanModal
        show={showUpgradeModal}
        handleClose={() => setShowUpgradeModal(false)}
        handleShowPayment={handleShowPayment}
        showPayPal={showPayPal}
        userId={user?._id}
        handlePaymentSuccess={handlePaymentSuccess}
      />
    </div>
  )
}

export default MarketingCampaign
