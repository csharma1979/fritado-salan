import React, { useState, useEffect } from 'react'
import { FaRedditSquare } from 'react-icons/fa'
import NoConnection from '../NoConnection'
import PageTitle from '../../../common/PageTitle'
import Breadcrumb from '../../../common/BreadCrumb'
import { useNavigate } from 'react-router-dom'
import { TbTransfer } from 'react-icons/tb'
import logo from '../../../../../assets/images/logo2.png'
import {
  getRedditUserInfo,
  disconnectRedditUser,
} from '../../../../services/ConnectWebsite/RedditService'
import { toast } from 'react-hot-toast'
import axios from 'axios'

const Reddit = () => {
  const [error, setError] = useState(null)
  const [status, setStatus] = useState(null)
  const [redditData, setRedditData] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getRedditUserInfo()

        if (data && Object.keys(data).length > 0) {
          setRedditData([data])
        } else {
          setRedditData(null) // Set to null if no valid data is found
        }
      } catch (err) {
        console.error('Error fetching Reddit data:', err)
        setRedditData(null)
      }
    }
    fetchData()
  }, [])

  const handlePostToLReddit = async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      return
    }

    try {
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}/reddit/test-post/content`,
        {
          token: token,
        },
      )
      console.log(response, 'res test post')
      toast.success('Test Successful! Your post was published to Reddit')
    } catch (error) {
      console.log(error, 'An error occurred while posting to Reddit')

      toast.error(
        'Test Failed! Unable to post to Reddit. Please check your connection or contact support',
      )
    }
  }

  const handleDisconnectReddit = async () => {
    const confirmDelete = window.confirm('Are you sure you want to disconnect this Reddit account?')
    if (!confirmDelete) return

    try {
      const response = await disconnectRedditUser()

      if (response.linkedinLogoutUrl) {
        window.open(response.linkedinLogoutUrl, '_blank')
      }
      window.location.href = `${process.env.FRONTEND_URL}/connect/connect-social-medias/reddit-setting`
      setRedditData([])
    } catch (error) {
      console.error('Error while disconnecting  Reddit :', error)
      toast.error('Failed to disconnect Reddit account.')
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const errorParam = params.get('error')
    const statusParam = params.get('status')

    if (errorParam) {
      setError('Reddit connection failed!')
    } else if (statusParam === 'success') {
      setStatus('Reddit account connected successfully!')
    }
  }, [])

  // const handleConnect = () => {
  //   const user = JSON.parse(localStorage.getItem('user'))
  //   const userId = user?._id
  //   if (!userId) {
  //     alert('User not found. Please log in.')
  //     return
  //   }
  //   window.location.href = `${process.env.REACT_APP_BASE_URL}/reddit/connect/auth?userId=${userId}`
  // }

  const handleConnect = () => {
    const user = JSON.parse(localStorage.getItem('user'))
    const userId = user?._id
    if (!userId) return alert('Login required')
  
    const state = encodeURIComponent(JSON.stringify({ userId, random: 'random_string' }))
    const clientId = process.env.REACT_APP_REDDIT_CLIENT_ID;
    const redirectUri = encodeURIComponent('https://server.fritado.com/reddit/callback')
    const scope = 'identity,read,submit'
  
    const redditAuthUrl = `https://www.reddit.com/api/v1/authorize?client_id=${clientId}&response_type=code&state=${state}&redirect_uri=${redirectUri}&duration=permanent&scope=${scope}`
  
    window.location.href = redditAuthUrl
  }
  

  useEffect(() => {
    if (status) {
      alert(status)
      navigate('/')
    } else if (error) {
      alert(error)
      navigate('/')
    }
  }, [status, error, navigate])

  return (
    <div className="container-fluid">
      <div className="inside-page-header ">
        <PageTitle Icon={FaRedditSquare} PageTitle="Reddit app setting" />

        <div className="breadcrumb-margin mt-md-0">
          <Breadcrumb />
        </div>
      </div>
      {redditData && redditData.length > 0 ? (
        <div
          className=" d-flex flex-column align-items-center justify-content-center mx-auto h-75 bg-white  position-relative "
          style={{ padding: '3.5rem 0' }}
        >
          <div className="d-flex align-items-center justify-content-center">
            <div className="d-flex flex-row gap-3 position-absolute my-3" style={{ top: '20px' }}>
              <div
                className="border rounded d-flex align-items-center justify-content-center bg-white"
                style={{ height: '100px' }}
              >
                <img src={logo} alt="logo" className="" style={{ width: '100px' }} />
              </div>
              <div className="pt-5">
                <TbTransfer color="green" size={34} />
              </div>
              <div
                className="border rounded-circle d-flex align-items-center justify-content-center bg-white"
                style={{ height: '100px' }}
              >
                <img src="" alt="profile" className="" style={{ width: '100px' }} />
                <div className="position-absolute" style={{ bottom: '-2px', right: '68px' }}>
                  {' '}
                  <FaRedditSquare size={30} color="#0077B5" />{' '}
                </div>
              </div>
            </div>
          </div>
          <div
            className="border rounded-top  p-4 mt-4"
            style={{ backgroundColor: '#004a6512', maxWidth: '370px' }}
          >
            <div className="" style={{ paddingTop: '3.5rem ' }}>
              <h6>Reddit Connected Successfully</h6>
              <div className="pt-2">
                <ul>
                  {redditData.map((user) => (
                    <div key={user._id}>
                      <li style={{ listStyleType: 'square' }}>
                        <strong>Account: </strong> {user.redditUsername}
                      </li>
                    </div>
                  ))}

                  <li style={{ listStyleType: 'square' }}>
                    <strong>Status: </strong> Connected and ready to post.
                  </li>
                  <li style={{ listStyleType: 'square' }}>
                    <strong>Next Step: </strong> Auto-publish your content seamlessly to Reddit.
                  </li>
                </ul>
              </div>
              <p>
                You can stop this sync with this third party in your Reddit settings. Fritado terms
                apply. Learn more.
              </p>
            </div>
          </div>

          <div className="d-flex flex-column">
            <div className="icon-container">
              <button
                className="btn-db rounded-0 my-0"
                style={{ cursor: 'pointer', width: '370px' }}
                onClick={handlePostToLReddit}
              >
                Test Auto Post
              </button>

              <div className="tooltip my-2">Validate your setup by posting a test update.</div>
            </div>

            <button
              className="btn-db bg-danger rounded-bottom rounded-top-0 my-1"
              onClick={handleDisconnectReddit}
              style={{ cursor: 'pointer', width: '370px' }}
            >
              Disconnect Account
            </button>
            <div className="tooltip my-2"> Remove this connection from your LinkedIn account.</div>
          </div>
        </div>
      ) : (
        <NoConnection
          heading={'No reddit Account Connected'}
          desc1={" It seems you haven't connected a reddit account yet."}
          desc2={
            'To get started, please connect your reddit account to enable seamless content posting.'
          }
          linkUrl={handleConnect}
        />
      )}
    </div>
  )
}

export default Reddit
