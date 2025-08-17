import React from 'react'

import { MdOutlineSettingsApplications } from 'react-icons/md'
import PageTitle from '../common/PageTitle'

import LinkedinPosting from './LinkedinBlogAutomation/LinkedinPosting'

import BlogPosting from './BlogAutomation.js/BlogPosting'
import RedditPosting from './RedditBlogAutomation/RedditPosting'

const SocialMediaAutomation = () => {
  return (
    <div className="">
      <PageTitle Icon={MdOutlineSettingsApplications} PageTitle="Automation" />

      <div className="d-flex flex-column gap-2">
        <BlogPosting />
        <LinkedinPosting />
        <RedditPosting />
      </div>
    </div>
  )
}

export default SocialMediaAutomation
