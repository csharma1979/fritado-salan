import { useState } from 'react';
import { changePassword } from '../../services/Auth/AuthApi';
import { FaEye, FaEyeSlash } from 'react-icons/fa';

export const useChangePassword = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // State for password visibility
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Function to handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setLoading(true);

    if (newPassword !== confirmPassword) {
      setErrorMessage('New password and confirm password do not match');
      setLoading(false);
      return;
    }

    try {
      const response = await changePassword(currentPassword, newPassword, confirmPassword);
      if (response.status === 200) {
        setSuccessMessage('Password updated successfully');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Error updating password');
    } finally {
      setLoading(false);
    }
  };

  // Toggle visibility of passwords
  const toggleVisibility = (setter, currentValue) => {
    setter(!currentValue);
  };

  // Icons for password visibility toggle
  const CurrentPasswordIcon = showCurrentPassword ? FaEyeSlash : FaEye;
  const NewPasswordIcon = showNewPassword ? FaEyeSlash : FaEye;
  const ConfirmPasswordIcon = showConfirmPassword ? FaEyeSlash : FaEye;

  return {
    currentPassword, setCurrentPassword,
    newPassword, setNewPassword,
    confirmPassword, setConfirmPassword,
    successMessage, errorMessage,
    handleSubmit, loading,
    showCurrentPassword, toggleCurrentPasswordVisibility: () => toggleVisibility(setShowCurrentPassword, showCurrentPassword),
    showNewPassword, toggleNewPasswordVisibility: () => toggleVisibility(setShowNewPassword, showNewPassword),
    showConfirmPassword, toggleConfirmPasswordVisibility: () => toggleVisibility(setShowConfirmPassword, showConfirmPassword),
    CurrentPasswordIcon, NewPasswordIcon, ConfirmPasswordIcon
  };
};
