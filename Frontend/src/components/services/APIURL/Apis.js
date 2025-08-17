export const API_BASE_URL = process.env.REACT_APP_BASE_URL

export const AUTH_API_ROUTES = {
  LOGIN: API_BASE_URL + '/api/auth/login',
  SIGNUP: API_BASE_URL + '/api/auth/signup',
  GOOGLE_SIGNUP: API_BASE_URL + '/api/auth/google',
  SEND_OTP: API_BASE_URL + '/api/auth/send-otp',
  FORGOT_PASSWORD: API_BASE_URL + '/api/auth/reset-password-token-link',
  FORGOT_PASSWORD: API_BASE_URL + '/api/auth/reset-password-token-link',
  NEW_PASSWORD: API_BASE_URL + '/api/auth/reset-password',
  SAVE_PROFILE: API_BASE_URL + '/api/auth/update-user-profile',
  FETCH_PROFILE: API_BASE_URL + '/api/auth/fetch-user-details',
  UPDATE_PAGE_PROGRESS: API_BASE_URL + '/api/auth/update-progress',
  UPDATE_USER_PLAN: API_BASE_URL + '/api/auth/update-plan',
  CHANGE_PASSWORD: API_BASE_URL + '/api/auth/changepassword',
  UPDATE_SECURITY_PIN: API_BASE_URL + '/api/auth/save-update/securitypin',
  UPDATE_PROFILE: API_BASE_URL + '/api/auth/profile/update',
  // tempRegistration api
  SAVE_TEMP_USER: API_BASE_URL + '/api/auth/save-temp-user',
  GET_TEMP_USERS: API_BASE_URL + '/api/auth/fetch/temp-users',

  // impersoniation user -> super admin
  IMPERSONATE_USER: API_BASE_URL + '/api/auth/impersonate',
  FETCH_ALL_USER_PAYMENTS: API_BASE_URL + '/api/auth/superadmin/all-payments',
}

export const DOMAIN_API_ROUTES = {
  CHECK_PJ_NAME: API_BASE_URL + '/api/domainName/check-ProjectUrl',
  SAVE_PJ_NAME: API_BASE_URL + '/api/domainName/projectUrl',
  GET_PJ_NAME: API_BASE_URL + '/api/domainName/fetch-projectUrl',
  UPDATE_WEBHOOK_URL: API_BASE_URL + '/api/domainName/update-webhook-url',
}

export const PORTAL_API_ROUTES = {
  GET_PJ_NAME: API_BASE_URL + '/api/domainName/fetch-projectUrl',
  WEBSITE_SCRAPE: API_BASE_URL + '/api/scrape/business-profile-generator',
  SAVE_BUSINESS: API_BASE_URL + '/api/businessProfile/create-businessProfile',
  SAVE_PRODUCT_SERVICE: API_BASE_URL + '/api/businessProfile/create-product&services',
  SAVE_LOCATION: API_BASE_URL + '/api/businessProfile/create-location',
  SAVE_KEYWORD: API_BASE_URL + '/api/businessProfile/save-keywords',
}

export const BLOG_API_ROUTES = {
  GET_BUSINESS_PROFILE: API_BASE_URL + '/api/businessProfile/get-businessProfile',

  //Blog topics
  SAVE_BLOG_TOPIC: API_BASE_URL + '/api/openAi/blog-topic-generator',
  ADD_NEW_TOPIC: API_BASE_URL + '/api/openAi/add-blog-topic',
  FETCH_BLOG_TOPICS: API_BASE_URL + '/api/openAi/fetch-blog-topics',
  UPLOAD_BLOG_TOPICS: API_BASE_URL + '/api/openAi/upload-blog-topics',
  DOWNLOAD_BLOG_TOPICS: API_BASE_URL + '/api/openAi/download-excel/blog-topics',
  DELETE_BLOG_TOPIC: API_BASE_URL + '/api/openAi/delete-topic',

  //BLOG DETAILS
  SAVE_BLOGS: API_BASE_URL + '/api/openAi/save-blogs',
  CHECK_BLOGS: API_BASE_URL + '/api/openAi/check-blogs',
  FETCH_BLOG_BY_TOPIC: API_BASE_URL + '/api/openAi/fetch-eachBlogs',
  UPDATE_BLOG_DETAILS: API_BASE_URL + '/api/openAi/update-each-blog-desc',
  APPROVE_BLOG: API_BASE_URL + '/api/openAi/blogs/:blogId/approve',
  GET_BLOG_STATUS: API_BASE_URL + '/api/openAi/blogs/status',
  RECENT_BLOG: API_BASE_URL + '/api/openAi/recent-blogs/publish',
  SCHEDULE_BLOG_POST_TIME: API_BASE_URL + '/api/openAi/schedule-blog-time',
  GET_SCHEDULED_TIME_BY_USER: API_BASE_URL + '/api/openAi/fetch-user-scheduled-time',
  GET_ALL_BLOGS: API_BASE_URL + '/api/openAi/get-allblogs',

  //blog image
  SAVE_BLOG_IMAGE: API_BASE_URL + '/api/openAi/save/blog-image',
  UPLOAD_IMAGE: API_BASE_URL + '/api/openAi/blog',
  SELECT_IMAGE: API_BASE_URL + '/api/openAi/blog/selected-image',

  //post blog on wordpress site
  PUBLISH_BLOG: API_BASE_URL + '/api/openAi/publish-blog', //wordpress
  PUBLISH_BLOG_PHP: API_BASE_URL + '/api/openAi/send-blog-post/Php_webhook',
  PUBLISH_BLOG_NODEJS: API_BASE_URL + '/api/openAi/publish-blog/node',

  //Blog Count
  SAVE_BLOG_COUNT: API_BASE_URL + '/api/openAi/save-blog-counts',
  GET_BLOG_COUNTS: API_BASE_URL + '/api/openAi/get-blog-count',
}

export const SOCIAL_MEDIA_BLOG_ROUTES = {
  SAVE_LINKEDIN_BLOG: API_BASE_URL + '/api/social-post/save-linkedin/blog',
  SAVE_LINKEDIN_BLOG_IMAGE: API_BASE_URL + '/api/social-post/save-linkedin/image',
  FETCH_aLL_LINKEDIN_BLOGS: API_BASE_URL + '/api/social-post/fetching/linkedin-blogs',
  APPROVE_LINKEDIN_BLOG: API_BASE_URL + '/api/social-post/linkedin-blog',
  FETCH_LINKEDIN_BLOG_BY_TOPIC: API_BASE_URL + '/api/social-post/linkedin-blog/by',
  DELETE_LINKEDIN_BLOG: API_BASE_URL + '/api/social-post/delete/linkedin-blog',
  LINKEDIN_FORCE_POST: API_BASE_URL + '/api/social-post/linkedin/force-post',
  CREATE_LINKEDIN_BLOG: API_BASE_URL + '/api/social-post/create/linkedin-blog',
  UPDATE_LINKEDIN_PUBLISH_DATE: API_BASE_URL + '/api/social-post/update/linkedin-post/publish-date',
  UPDATE_LINKEDIN_BLOGDESCRIPTION:
    API_BASE_URL + '/api/social-post/update/linkedin-blogdescription',
  //Reddit apis
  FETCH_REDDIT_DATA: API_BASE_URL + '/reddit/fetch/user-info',
  TEST_POST_REDDIT: API_BASE_URL + '/reddit/test-post/content',
  FORCE_POST_REDDIT: API_BASE_URL + '/reddit/force-post/content',
  DISCONNECT_REDDIT: API_BASE_URL + '/reddit/disconnect/reddit-user',
}

export const BUSINESS_PROFILE_ROUTES = {
  UPDATE_BP: API_BASE_URL + '/api/businessProfile/update-businessProfile',
  SAVE_BP: API_BASE_URL + '/api/businessProfile/create-businessProfile',

  CREATE_LOCATION: API_BASE_URL + '/api/businessProfile/create-location',

  CREATE_PRODUCT_AND_SERVICE: API_BASE_URL + '/api/businessProfile/create-product&services',
  UPDATE_SINGLE_PRODUCT_AND_SERVICE:
    API_BASE_URL + '/api/businessProfile/update-single-product-service',
  DELETE_PRODUCT_AND_SERVICE: API_BASE_URL + '/api/businessProfile/delete-product-service',
  CREATE_sINGLE_PRODUCT_AND_SERVICE:
    API_BASE_URL + '/api/businessProfile/create-single-product&services',
  GET_PRODUCT_AND_SERVICE: API_BASE_URL + '/api/businessProfile/get-product-service',

  GET_ABOUT_BP: API_BASE_URL + '/api/businessProfile/get-businessProfile',
  SAVE_BUSINESS_INFO: API_BASE_URL + '/api/businessProfile/save-businessinfo',
  UPDATE_BUSINESS_INFO: API_BASE_URL + '/api/businessProfile/update-businessinfo',
  UPDATE_INDUSTRY_TYPE: API_BASE_URL + '/api/businessProfile/update-industry-type',
  SAVE_BUSINESS_LOCATION: API_BASE_URL + '/api/businessProfile/save/business-location',
  DELETE_BUSINESS_LOCATION: API_BASE_URL + '/api/businessProfile/delete/business-location',
  UPDATE_BUSINESS_LOCATION: API_BASE_URL + '/api/businessProfile/update/business-location',
  ADD_TARGET_NICHE: API_BASE_URL + '/api/businessProfile/add/business-target-niche',
  DELETE_TARGET_NICHE: API_BASE_URL + '/api/businessProfile/delete/business-target-niche',
  UPDATE_TARGET_NICHE: API_BASE_URL + '/api/businessProfile/update/business-target-niche',

  GET_LOCATION: API_BASE_URL + '/api/businessProfile/get-location',
  UPDATE_SINGLE_LOCATION: API_BASE_URL + '/api/businessProfile/update-location-name',
  DELETE_SINGLE_LOCATION: API_BASE_URL + '/api/businessProfile/delete/location-item',
  CREATE_SINGLE_LOCATION: API_BASE_URL + '/api/businessProfile/create/new-location',

  GET_KEYWORD: API_BASE_URL + '/api/businessProfile/get-keywords',
  DELETE_SINGLE_KEYWORD: API_BASE_URL + '/api/businessProfile/delete-keyword',
  CREATE_SINGLE_KEYWORD: API_BASE_URL + '/api/businessProfile/create-single-keywords',
}

export const BILLING_PLANS_PAYMENT = {
  GET_PAYMENT_DETAILS: API_BASE_URL + '/api/payment/fetching-payment-details',
  GET_TRIAL_DATE: API_BASE_URL + '/api/payment/getting-trial-date',

  CREATE_ORDER: API_BASE_URL + '/api/payment/create-order',
  CAPTURE_PAYMENT: API_BASE_URL + '/api/payment/capture-payment',
  UPDATE_BILLING_BY_ADMIN: API_BASE_URL + '/api/payment',
  UPDATE_BILL_ACCOUNT: API_BASE_URL + '/api/payment/update/bill/account',

  DOWNLOAD_INVOICE: API_BASE_URL + '/api/payment/download-invoice',
  DELETE_USER_PAYMENT_ENTRY: API_BASE_URL + '/api/payment/user-payment',
}

export const PROMPT_API = {
  SAVE_PROMPTS: API_BASE_URL + '/api/prompts/save-prompt-details',
  GET_PROMPTS: API_BASE_URL + '/api/prompts/fetch-prompt-details',
}

export const USER_MANAGER = {
  FETCH_USER_INFO: API_BASE_URL + '/api/auth/fetch-all-users-details',
  DELETE_USER_DATA: API_BASE_URL + '/api/super-admin/user-package/delete-user',
}

export const COUPAN_MANAGER = {
  GET_ALL_COUPAN: API_BASE_URL + '/api/coupons/get-all',
  DELETE_EACH_COUPAN: API_BASE_URL + '/api/coupons/delete',
  CREATE_COUPAN: API_BASE_URL + '/api/coupons/create',
  VALIDATE_COUPON: API_BASE_URL + '/api/coupons/validate',
}

export const ADMIN_PACKAGE_MANAGER = {
  CREATE_PACKAGE: API_BASE_URL + '/api/super-admin/package/create-package',
  UPDATE_PACKAGE: API_BASE_URL + '/api/super-admin/package/update-package',
  GETALL_PACKAGE: API_BASE_URL + '/api/super-admin/package/getall-Packages',
  DELETE_PACKAGE: API_BASE_URL + '/api/super-admin/package/delete-package',
}

export const CONNECT_WEBSITE = {
  SAVE_WEBSITE_TYPE: API_BASE_URL + '/api/connect/save-website-type',
  GET_WEBSITE_INFO: API_BASE_URL + '/api/connect/fetch-website-details',
  DELETE_WEBSITE: API_BASE_URL + '',
  WEBSITE_CONNECTION_STATUS: API_BASE_URL + '/api/connect/websiteConnection-status',
}

export const GOOGLE_ANALYTICS = {
  SAVE_PROPERTY_ID: API_BASE_URL + '/api/analytics/save/property-id',
  DELETE_PROPERTY_ID: API_BASE_URL + '/api/analytics/delete/property-id',
  FETCH_PROPERTY_ID: API_BASE_URL + '/api/analytics/fetch/property-id',
  GET_ANALYTICS_DATA: API_BASE_URL + '/api/analytics/reporting',
  GET_30MIN_ACTIVE_ANALYTICS_DATA: API_BASE_URL + '/api/analytics/report/active-users/property-id',
}

export const LINKEDIN_CONNECTION = {
  TEST_POST: API_BASE_URL + '/test/linkedin-post',
  DISCONNECT_LINKEDIN: API_BASE_URL + '/disconnect',
  FETCH_LINKEDIN_DATA: API_BASE_URL + '/fetch/user-linkedin-data',
}

export const LEAD_APIS = {
  SAVE_LEAD_PROMPT: API_BASE_URL + '/api/lead/save/lead-prompt',
  FETCH_LEAD_PROMPT: API_BASE_URL + '/api/lead/get/user-lead-prompt',
  DELETE_LEAD_PROMPT: API_BASE_URL + '/api/lead/delete/user-lead-prompt/:id',

  FETCH_USER_LEADS: API_BASE_URL + '/api/lead/get-all/user-lead',
}

export const EMAIL_APIS = {
  SAVE_EMAIL_CONFIGS: API_BASE_URL + '/api/smtp/save-smtp-config',
  GET_EMAIL_CONFIGS: API_BASE_URL + '/api/fetch/email-configs',
  ACTIVATE_EMAIL: API_BASE_URL + '/api/activate-email',
  DELETE_EMAIL_CONFIG: API_BASE_URL + '/api/delete/user-email-configs',
  DEACTIVATE_ALL_EMAIL: API_BASE_URL + '/api/deactivate/email-configs',
  ACTIVE_EMAIL: API_BASE_URL + '/api/get/active-email',
  SEND_TEST_EMAIL: API_BASE_URL + '/api/send/test-email',
}

export const CAMPAIGN_APIS = {
  SAVE_CAMPAIGN_NAME: API_BASE_URL + '/api/campaign/save/campaign-name',
  SAVE_LEAD_AI_PROMPT: API_BASE_URL + '/api/campaign/save/lead-ai-prompt',
  SAVE_EMAIL_SUBJECT: API_BASE_URL + '/api/campaign/save/email-subject',
  FETCH_CAMPAIGNS: API_BASE_URL + '/api/campaign/get-campaigns',
  GET_CAMPAIGN_PROMPT: API_BASE_URL + '/api/campaign/get-campaign',
  SAVE_EMAIL_TEMPLATE: API_BASE_URL + '/api/campaign/save/email-template',
  GET_CAMPAIGN_CONTACTS: API_BASE_URL + '/api/campaign/fetch/campaign-contacts/folder-contacts',
  SAVE_CAMPAIGN_RECIPIENTS: API_BASE_URL + '/api/campaign/save',
}

export const CONTACT_APIS = {
  SAVE_FOLDERNAME: API_BASE_URL + '/api/contacts/create-folder',
  UPLOAD_CONTACTS: API_BASE_URL + '/api/contacts/upload-contacts',
  FETCH_FOLDER_CONTACTS: API_BASE_URL + '/api/contacts/fetch/folders-contacts',
  SAVE_SINGLE_CONTACT: API_BASE_URL + '/api/contacts/save/folder-contact',
  SCHEDULE_CAMPAIGN: API_BASE_URL + '/api/contacts/schedule/campaign/email-automation',
  TOGGLE_SCHEDULE_STATUS: API_BASE_URL + '/api/contacts/toggle/schedule-status',
  COUNT_CAMPAIGN_CONTACTS: API_BASE_URL + '/api/contacts/count-contacts',
}
