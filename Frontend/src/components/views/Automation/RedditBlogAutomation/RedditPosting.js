import React, { useState } from 'react'
import { DayPicker } from 'react-day-picker'
import 'react-day-picker/dist/style.css'
import GenericPost from '../GenericPostComponents/GenericPost'
import PostFilter from '../GenericPostComponents/PostFilter'
import { formatDate } from '../../../services/formatDate'
import { GoDotFill } from 'react-icons/go'
import PostDropDown from '../GenericPostComponents/PostDropDown'
import Pagination from '../../common/Pagination'
import BlogEmptyState from '../GenericPostComponents/BlogEmptyState'
import AlertPostModal from '../GenericPostComponents/AlertPostModal'
import { LiaRedditSquare } from 'react-icons/lia'
import { truncateTopic, isValidDate } from '../../ContentMarketing/UpcomingBlogs/BlogUtils'
import PostModal from '../BlogAutomation.js/PostModal'
import { useUpcomingBlogData } from '../../ContentMarketing/BlogCustomHook/useUpcomingBlogData'
import { usePublishBlog } from '../../ContentMarketing/BlogCustomHook/usePublishBlog'
import usePostFilter from '../../ContentMarketing/BlogCustomHook/usePostFilter'
import { useGenerateBlog } from '../../ContentMarketing/BlogCustomHook/useGenerateBlog'
import { useBlogTopicGenerate } from '../../ContentMarketing/BlogCustomHook/useBlogTopicGenerate'
import { forcePostOnReddit } from '../../../services/ConnectWebsite/RedditService'

const RedditPosting = () => {
  const [flip, setFlip] = useState(false)
  const [showDropdown, setShowDropdown] = useState(null)
  const [selectedBlog, setSelectedBlog] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [resultsPerPage, setResultsPerPage] = useState(10)
  const [openDatePickerIndex, setOpenDatePickerIndex] = useState(null)
  const { topics, setTopics } = useBlogTopicGenerate()
  const { handleEyeButtonClick, loadingViewPost } = useGenerateBlog()
  const { handlePublish, loadingForcePosting, isAlertForcePost, setIsAlertForcePost } =
    usePublishBlog()

  const {
    filterBlogs,
    setActiveTab,
    activeTab,
    updateFilters,
    filters,
    resetFilters,
    getPostCount,
  } = usePostFilter(topics)

  const {
    statusMap,
    setStatusMap,
    handleDeleteButtonClick,
    blogCounts,
    handleDownloadExcel,
    handleDateChange,
    handleUpdateStatus,
  } = useUpcomingBlogData()

  const handleViewPost = async (topic) => {
    try {
      const blogData = await handleEyeButtonClick(topic)

      if (blogData) {
        setSelectedBlog({ ...blogData, topic })
        setIsModalOpen(true)
      }
    } catch (error) {
      console.error('Error in viewing post:', error)
    }
  }

  const confirmForcePosting = (blogId) => {
    const confirm = window.confirm('Are you sure you want to force post this blog?')
    if (confirm) {
      forcePostOnReddit(blogId)
    }
  }

  const handleFilterChange = (selectedFilter, selectedSort, dateRange) => {
    updateFilters({
      status: selectedFilter || filters.status,
      sort: selectedSort || filters.sort,
      dateRange: dateRange || filters.dateRange,
    })
  }

  const handleToggleFlip = () => {
    setFlip(!flip)
  }

  const handleDateRangeChange = ({ startDate, endDate }) => {
    updateFilters({ dateRange: { startDate, endDate } })
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedBlog(null)
  }

  const menuItems = (topic, blogId, statusDetails) => [
    {
      label: loadingViewPost ? <div class="custom-loader"></div> : 'View article',
      onClick: () => handleViewPost(topic),
      disabled: false,
    },
    {
      label: loadingForcePosting ? <div class="custom-loader"></div> : 'Force article post',
      onClick: () => {
        if (blogId) {
          confirmForcePosting(blogId)
        } else {
          console.error('Missing blogId for force post')
        }
      },

      disabled: !blogId || statusDetails?.redditPostStatus === 'Published',
    },
  ]

  const approvedBlogs = filterBlogs().filter((topic) => statusMap[topic]?.status === 'approved')

  const totalBlogs = approvedBlogs.length
  const paginatedBlogs = approvedBlogs.slice(
    (currentPage - 1) * resultsPerPage,
    currentPage * resultsPerPage,
  )
  

  return (
    <div className="container-fluid">
      <div className="generic-post-box ">
        <GenericPost
          platformName="Reddit"
          platformIcon={LiaRedditSquare}
          toggleClick={handleToggleFlip}
          approveCount={blogCounts?.ApprovedBlogs}
          pendingCount={blogCounts?.PendingBlogs}
          publishCount={blogCounts?.PublishedBlogs}
          setActiveTab={setActiveTab}
        />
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

      {/* alert modal when user account is not connected with us */}
      {isAlertForcePost && (
        <div className="modal-overlay">
          <AlertPostModal
            isOpen={isAlertForcePost}
            onClose={() => setIsAlertForcePost(false)}
            link={'https://platform.fritado.com/connect'}
            title="Reddit Not Connected"
            description={`It looks like your reddit account isn't connected yet. To force post this blog, you'll need to connect your reddit account first. Please connect now to proceed`}
          />
        </div>
      )}
      {flip && (
        <div className="show-topics">
          {paginatedBlogs.length > 0 ? (
            paginatedBlogs.map((topic, index) => {
              const statusDetails = statusMap[topic]
             
              const statusColor =
                statusDetails?.redditPostStatus === 'Published' ? 'green' : 'orange'

              const PublishDate = statusDetails?.publishDate
              const approvedDate = statusDetails?.approvedDate
              const blogId = statusDetails?.blogId
              const PostingDate = statusDetails?.PostingDate
              return (
                <div
                  key={index}
                  style={{ cursor: 'pointer' }}
                  className={`topics-box  ${index % 2 === 0 ? 'bg-color' : 'bg-white'}`}
                >
                  <div className="topic" onClick={() => handleViewPost(topic)}>
                    <p>Article</p>
                    <strong>{truncateTopic(topic, 40)}</strong>
                  </div>
                  <div className="publish-on">
                    <p> Scheduled </p>

                    <strong
                      
                      style={{ cursor: 'pointer', display: 'inline-block', minWidth: '100px' }}
                    >
                      {isValidDate(new Date(PublishDate))
                        ? formatDate(new Date(PublishDate), 'yyyy-MM-dd')
                        : '-----'}
                    </strong>

                    {openDatePickerIndex === index && (
                      <div
                        style={{ position: 'absolute', zIndex: 10 }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <DayPicker
                          mode="single"
                          selected={new Date(PublishDate)}
                          onSelect={(date) => {
                            handleDateChange(date, blogId)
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

                    <strong>{formatDate(approvedDate)} </strong>
                  </div>

                  <div className="d-flex flex-column">
                    <p> Status</p>
                    <GoDotFill size={22} color={statusColor} />
                  </div>

                  <PostDropDown
                    menuItems={menuItems(topic, blogId, statusDetails)}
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
          {/* pagination logic  */}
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

      {selectedBlog && (
        <div className="modal-overlay">
          <div className="">
            <PostModal
              isOpen={isModalOpen}
              onClose={handleCloseModal}
              blog={selectedBlog}
              topic={selectedBlog.topic}
              // onUpdate={handleUpdateBlog}
              // onUpdateStatus={handleUpdateStatus}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default RedditPosting
