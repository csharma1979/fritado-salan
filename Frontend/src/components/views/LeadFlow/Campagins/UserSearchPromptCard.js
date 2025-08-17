import React, { useState, useEffect } from 'react'
import CreateCampaign from '../Campagins/CampaignSetup/CreateCampaign'
import { fetchCampaigns } from '../../../services/LeadService/CampaignService'
import CampaignItem from './CampaignSetup/CampaignItem'
import { useNavigate } from 'react-router-dom'
import NoConnection from '../../API-Channels/SocialMediaPages/NoConnection'
import { useSelector } from 'react-redux'
import PaypalButton from '../../BillingsAndPlans/Plans/PaypalButton'

const UserSearchPromptCard = () => {
  const user = useSelector((state) => state.auth.user)
  const paymentDetails = useSelector((state) => state.auth.paymentDetails)
  const [showPayPal, setShowPayPal] = useState(false)

  const [showCreateCampaign, setShowCreateCampaign] = useState(false)
  const [campaigns, setCampaigns] = useState([])
  const [statusFilter, setStatusFilter] = useState('')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  const handleCampaignClick = (id) => {
    localStorage.setItem('campaignId', id)
    navigate('/marketing-campaign')
  }

  useEffect(() => {
    const getCampaigns = async () => {
      try {
        const data = await fetchCampaigns()

        const transformedCampaigns = data.map((item) => ({
          id: item._id,
          campaignId: item.campaignId,
          title: item.campaignName,
          status: item.status === 'draft' ? 'Draft' : 'Sent',
          statusColor: item.status === 'draft' ? 'secondary' : 'success',
          date: new Date(item.updatedAt).toLocaleString(),
          recipients: null,
          opens: null,
          clicks: null,
          unsubscribed: null,
          opensPercent: null,
          clicksPercent: null,
          unsubscribedPercent: null,
          scheduleStatus: item.schedule?.status,
        }))

        setCampaigns(transformedCampaigns)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    getCampaigns()
  }, [])

  const handleShowPayment = () => {
    setShowPayPal(true)
  }

  const handlePaymentSuccess = () => {
    navigate('/billing-and-plan')
    // window.location.reload()
  }

  const handleShowCreateCampaign = () => {
    setShowCreateCampaign(true)
  }
  return (
    <div className="container">
      <div className="page-height bg-white border p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2>Campaigns</h2>

          <div className="d-flex flex-row gap-3 ">
            <button className="btn-db my-0" onClick={() => setShowCreateCampaign(true)}>
              Create campaign
            </button>
          </div>
        </div>

        {campaigns.length > 0 && (
          <div className="d-flex flex-row align-items-center gap-3 mb-3">
            <input
              type="search"
              className="form-control flex-grow-1"
              placeholder="Search for a campaign"
              aria-label="Search for a campaign"
              style={{ minWidth: '200px', maxWidth: '400px' }}
            />
            <select className="form-select" aria-label="Filter by status">
              <option value="">All statuses</option>
              <option value="sent">Sent</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        )}
        {campaigns.length > 0 ? (
          campaigns.map((campaign) => (
            <CampaignItem key={campaign.id} campaign={campaign} onClick={handleCampaignClick} />
          ))
        ) : (
          <NoConnection
            heading={'No Campaigns Yet'}
            desc1={
              'Start by creating a campaign to reach your audience and track results effectively.'
            }
            desc2={'Create Campaign'}
            buttonText="Create campaign"
            linkUrl={handleShowCreateCampaign}
          />
        )}
      </div>
      <CreateCampaign show={showCreateCampaign} handleClose={() => setShowCreateCampaign(false)} />
    </div>
  )
}

export default UserSearchPromptCard
