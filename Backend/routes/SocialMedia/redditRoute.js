const express = require('express');
const router = express.Router();
const {auth} = require("../../middlewares/auth")
const {redditAuthConnect,redditAuthCallback ,submitRedditTestPost ,getRedditUserData ,forcePostReddit , 
    redditDisconnect
} = require("../../controllers/SocialMedia/RedditConnect")

router.get('/connect/auth', redditAuthConnect);
router.get("/callback", redditAuthCallback);


router.get('/fetch/user-info' ,auth, getRedditUserData)
router.post('/test-post/content',auth, submitRedditTestPost);
router.post('/force-post/content',auth, forcePostReddit);
router.post('/disconnect/reddit-user',auth, redditDisconnect);

module.exports = router;
