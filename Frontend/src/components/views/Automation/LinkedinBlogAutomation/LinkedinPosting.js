import React, { useState, useEffect } from 'react'
import GenericPost from '../GenericPostComponents/GenericPost'
import { IoAdd } from 'react-icons/io5'
import PostFilter from '../GenericPostComponents/PostFilter'
import { FaLinkedin } from 'react-icons/fa6'
import { formatDate } from '../../../services/formatDate'
import { GoDotFill } from 'react-icons/go'
import AddNewBlogTopicModal from '../../ContentMarketing/AddNewBlogTopicModal'
import {
  fetchAllLinkedinBlogs,
  fetchLinkedinBlogsByTopic,
  deleteLinkedinBlog,
  linkedinForcePost,
} from '../../../services/SocialMediaBlogService/LinkeidnBlogService'
import { truncateTopic, isValidDate } from '../../ContentMarketing/UpcomingBlogs/BlogUtils'
import LinkedinBlogDetailModal from './LinkedinBlogDetailModal'
import { fetchBlogCount, saveBlogCount } from '../../../services/BlogTopicApi'
import PostDropDown from '../GenericPostComponents/PostDropDown'
import LinkedinAddNewBlog from './LinkedinAddNewBlog'
import { DayPicker } from 'react-day-picker'
import 'react-day-picker/dist/style.css'
import useDateChange from '../../ContentMarketing/LinkedinBlogCustomHook/useLinkedinBlogHook'
import Pagination from '../../common/Pagination'
import useFilteredBlogs from '../../ContentMarketing/LinkedinBlogCustomHook/useFilteredBlogs'
import BlogEmptyState from '../GenericPostComponents/BlogEmptyState'
import { fetchLinkedInData } from '../../../services/ConnectWebsite/LinkedinService'
import AlertPostModal from '../GenericPostComponents/AlertPostModal'
import { toast } from 'react-hot-toast'

const LinkedinPosting = () => {
  const [flip, setFlip] = useState(false)
  const [blogData, setBlogData] = useState([])
  const [showDropdown, setShowDropdown] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [resultsPerPage, setResultsPerPage] = useState(10)
  const [totalResults, setTotalResults] = useState(0)
  const [selectedBlog, setSelectedBlog] = useState(null)
  const [openDatePickerIndex, setOpenDatePickerIndex] = useState(null)
  const [blogCounts, setBlogCounts] = useState({
    linkedinApprovedBlogs: 0,
    linkedinPublishedBlogs: 0,
    linkedinPendingBlogs: 0,
  })
  const { filterBlogs, setActiveTab, activeTab, updateFilters, filters, resetFilters, setFilters } =
    useFilteredBlogs(blogData)
  const [showAddNewBlog, setShowAddNewBlog] = useState(false)
  const { handleDateChange } = useDateChange(blogData, setBlogData)
  const [isAlertForcePost, setIsAlertForcePost] = useState(false)

  const handleFilterChange = (selectedFilter, selectedSort, dateRange) => {
    updateFilters({
      status: selectedFilter || filters.status,
      sort: selectedSort || filters.sort,
      dateRange: dateRange || filters.dateRange,
    })
  }

  const handleDateRangeChange = ({ startDate, endDate }) => {
    updateFilters({ dateRange: { startDate, endDate } })
  }
  const handleAddNewBlogToggle = () => {
    setShowAddNewBlog(!showAddNewBlog)
  }
  // Function to add a new blog to the list
  const handleAddNewBlog = (newBlog) => {
    setBlogData((prevBlogData) => {
      const updatedBlogs = [newBlog, ...prevBlogData]

      return updatedBlogs
    })
    setShowAddNewBlog(false)
  }

  const handleUpdateStatus = (updatedBlog) => {
    setBlogData((prevBlogData) =>
      prevBlogData.map((blog) =>
        blog._id === updatedBlog._id ? { ...blog, ...updatedBlog } : blog,
      ),
    )
  }

  const handleToggleFlip = () => {
    setFlip(!flip)
  }
  const handleFetchLinkedinBlogs = async (page = currentPage, limit = resultsPerPage) => {
    const response = await fetchAllLinkedinBlogs(page, limit)

    if (response?.data) {
      setBlogData(response.data)
      setTotalResults(response.total || 0)
    }
  }

  const loadBlogCounts = async () => {
    try {
      const response = await fetchBlogCount()

      const { LinkedinApprovedBlogs, LinkedinPendingBlogs, LinkedinPublishedBlogs } = response.data

      setBlogCounts({
        linkedinApprovedBlogs: LinkedinApprovedBlogs || 0,
        linkedinPublishedBlogs: LinkedinPublishedBlogs || 0,
        linkedinPendingBlogs: LinkedinPendingBlogs || 0,
      })
    } catch (err) {
      console.log(err.message)
    }
  }
  useEffect(() => {
    loadBlogCounts()
    handleFetchLinkedinBlogs()
  }, [])

  const handleViewLinkedinBlog = async (blog) => {
    try {
      const response = await fetchLinkedinBlogsByTopic(blog.topic)

      setSelectedBlog({ ...blog, details: response.data })
      setIsModalOpen(true)
    } catch (error) {
      console.error('Error fetching blog details:', error)
    }
  }

  const handleDeleteLinkedinBlog = async (blog) => {
    const confirm = window.confirm('Are you sure you want to delete this blog?')
    if (confirm) {
      await deleteLinkedinBlog(blog._id)
      toast.success('Blog deleted successfully!')
      setBlogData((prevBlogData) => prevBlogData.filter((item) => item._id !== blog._id))
    }
    // try {
    //   await saveBlogCount()
    // } catch (error) {
    //   console.error('Error updating blog counts:', error)
    // }
  }

  const handleForcePost = async (blog) => {
    if (blog?.status !== 'approved') {
      toast.error('Please approve the blog first before force posting.')
      return
    }
    const confirm = window.confirm('Are you sure you want to force post this blog?')
    if (confirm) {
      const linkedinUserData = await fetchLinkedInData()

      if (!linkedinUserData) {
        setIsAlertForcePost(true)
        return
      }
      await linkedinForcePost(blog._id)
      toast.success('Blog posted successfully!')
    }
    // try {
    //   await saveBlogCount()
    // } catch (error) {
    //   console.error('Error updating blog counts:', error)
    // }
  }
  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedBlog(null)
  }

  const handleModalOpen = () => {
    setShowModal(true)
  }
  const closeModal = () => {
    setShowModal(false)
  }

  const getPostCount = () => {
    switch (activeTab) {
      case 'Pending':
        return blogCounts?.linkedinPendingBlogs || 0
      case 'approved':
        return blogCounts?.linkedinApprovedBlogs || 0
      case 'Published':
        return blogCounts?.linkedinPublishedBlogs || 0
      default:
        return (
          blogCounts?.linkedinPendingBlogs +
            blogCounts?.linkedinApprovedBlogs +
            blogCounts?.linkedinPublishedBlogs || 0
        )
    }
  }

  const menuItems = (blog) => [
    {
      label: 'View campaign',
      onClick: () => handleViewLinkedinBlog(blog),
      disabled: false,
    },
    {
      label: 'Force campaign post',
      onClick: () => handleForcePost(blog),
      disabled: blog?.blogPostingStatus === 'Published',
    },
    {
      label: 'Delete campaign',
      onClick: () => handleDeleteLinkedinBlog(blog),
      disabled: blog?.blogPostingStatus === 'Published',
    },
  ]

  const totalBlogs = filterBlogs().length
  const paginatedBlogs = filterBlogs().slice(
    (currentPage - 1) * resultsPerPage,
    currentPage * resultsPerPage,
  )
  return (
    <div className="container-fluid">
      <div className=" border rounded px-3 pt-3 bg-white">
        <GenericPost
          platformName="Linkedin"
          platformIcon={FaLinkedin}
          toggleClick={handleToggleFlip}
          pendingCount={blogCounts.linkedinPendingBlogs}
          approveCount={blogCounts.linkedinApprovedBlogs}
          publishCount={blogCounts.linkedinPublishedBlogs}
          setActiveTab={setActiveTab}
          extraContent={
            flip && (
              <button onClick={handleAddNewBlogToggle} className="btn-db me-2 ">
                Add campaign
                <span>
                  <IoAdd size={26} />
                </span>
              </button>
            )
          }
        />
        {showAddNewBlog && (
          <div className="mt-3">
            <LinkedinAddNewBlog
              closeAddNewBlog={handleAddNewBlogToggle}
              onBlogAdded={handleAddNewBlog}
            />
          </div>
        )}
        {flip && (
          <PostFilter
            postCount={getPostCount()}
            onReset={resetFilters}
            onFilterChange={(selectedFilter, selectedSort) =>
              handleFilterChange(selectedFilter, selectedSort)
            }
            onDateRangeChange={handleDateRangeChange}
            startDate={filters.dateRange.startDate}
            endDate={filters.dateRange.endDate}
          />
        )}
      </div>
      {isAlertForcePost && (
        <div className="modal-overlay">
          <AlertPostModal
            isOpen={isAlertForcePost}
            onClose={() => setIsAlertForcePost(false)}
            link={'https://platform.fritado.com/connect/connect-social-medias'}
            title="LinkedIn Account Not Connected"
            description="To force post this content to your LinkedIn account, you need to connect your LinkedIn profile first."
          />
        </div>
      )}
      {flip && (
        <div className="d-flex flex-column align-items-center border show-topics">
          {paginatedBlogs.length > 0 ? (
            paginatedBlogs.map((blog, index) => {
              const statusColor =
                blog?.status === 'approved' && blog?.blogPostingStatus === 'Pending'
                  ? 'orange'
                  : blog?.blogPostingStatus === 'Published'
                    ? 'green'
                    : blog?.status === 'pending'
                      ? 'red'
                      : 'red'
              return (
                <div
                  key={blog._id}
                  className={` topics-box  ${index % 2 === 0 ? 'bg-color' : 'bg-white'}`}
                >
                  <div className="topic" onClick={() => handleViewLinkedinBlog(blog)}>
                    <p>Campaign</p>
                    <strong>{truncateTopic(blog.topic, 40)}</strong>
                  </div>

                  <div className="publish-on">
                    <p> Scheduled </p>

                    <strong
                      onClick={() => setOpenDatePickerIndex(index)}
                      style={{ cursor: 'pointer', display: 'inline-block', minWidth: '100px' }}
                    >
                      {isValidDate(new Date(blog.PublishDate))
                        ? formatDate(new Date(blog.PublishDate), 'yyyy-MM-dd')
                        : '-----'}
                    </strong>

                    {openDatePickerIndex === index && (
                      <div
                        style={{ position: 'absolute', zIndex: 10 }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <DayPicker
                          mode="single"
                          selected={new Date(blog.PublishDate)}
                          onSelect={(date) => {
                            handleDateChange(date, blog._id)
                            setOpenDatePickerIndex(null)
                          }}
                          showOutsideDays
                          className="calendar bg-white shadow-md p-2 rounded-lg"
                        />
                      </div>
                    )}
                  </div>

                  <div className="approved-on">
                    <p> Approved </p>
                    <strong>{formatDate(blog?.approvedDate)}</strong>
                  </div>
                  <div className="published">
                    <p>Published </p>
                    <strong>{formatDate(blog?.PostingDate)}</strong>
                  </div>
                  <div className="d-flex flex-column">
                    Status
                    <GoDotFill size={22} color={statusColor} />
                  </div>

                  <PostDropDown
                    menuItems={menuItems(blog, blog._d, blog)}
                    showDropdown={showDropdown}
                    toggleDropdown={setShowDropdown}
                    index={index}
                    showIcon={true}
                  />
                </div>
              )
            })
          ) : (
            <BlogEmptyState filterType={activeTab} filters={filters} resetFilters={resetFilters} />
          )}

          <Pagination
            totalResults={totalBlogs}
            initialResultsPerPage={resultsPerPage}
            currentPage={currentPage}
            onPageChange={(page) => setCurrentPage(page)}
            onResultsPerPageChange={(newResultsPerPage) => {
              setResultsPerPage(newResultsPerPage)
              setCurrentPage(1)
            }}
          />
        </div>
      )}

      {showModal && (
        <div className="modal-overlay">
          <div className="">
            <AddNewBlogTopicModal closeModal={closeModal} setTopics={setTopics} topics={topics} />
          </div>
        </div>
      )}
      {selectedBlog && (
        <div className="modal-overlay">
          <div className="">
            <LinkedinBlogDetailModal
              isOpen={isModalOpen}
              onClose={handleCloseModal}
              blog={selectedBlog}
              onUpdateStatus={handleUpdateStatus}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default LinkedinPosting
