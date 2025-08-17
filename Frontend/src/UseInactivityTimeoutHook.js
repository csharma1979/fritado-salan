import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const UseInactivityTimeout = (timeoutDuration ,isAuthenticated) => {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) return; // Exit early if not authenticated
    let timeout;

    const handleLogout = () => {
      //console.log('User has been inactive for 15 minutes, logging out.');
      alert('Your session is inactive. For your security and optimal experience, please refresh the page or log in to continue.');
      localStorage.removeItem('token'); // Remove token
      navigate('/login'); // Redirect to login page
    };

    const resetTimeout = () => {
      clearTimeout(timeout);
      timeout = setTimeout(handleLogout, timeoutDuration);
    };

    // User activity events to listen for
    const activityEvents = ['mousemove', 'keypress', 'scroll', 'click'];

    // Set up the event listeners to track activity
    activityEvents.forEach(event => {
      window.addEventListener(event, resetTimeout);
    });

    resetTimeout(); // Initialize the timeout on component mount

    // Clean up the event listeners when component unmounts
    return () => {
      activityEvents.forEach(event => {
        window.removeEventListener(event, resetTimeout);
      });
      clearTimeout(timeout);
    };
  }, [navigate, timeoutDuration ,isAuthenticated]);
};

export default UseInactivityTimeout;
