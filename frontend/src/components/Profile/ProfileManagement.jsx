import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './ProfileManagement.css';

const ProfileManagement = () => {
  const { user: authUser } = useAuth();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeSection, setActiveSection] = useState('profile');
  
  // Email verification state
  const [emailVerificationStatus, setEmailVerificationStatus] = useState({
    isVerified: false,
    hasPendingVerification: false,
    isExpired: false
  });
  const [isSendingVerification, setIsSendingVerification] = useState(false);
  
  // Profile update form
  const [profileForm, setProfileForm] = useState({
    prenom: '',
    nom: '',
    email: '',
    dateNaissance: '',
    telephone: '',
    adresse: '',
    poste: '',
    departement: '',
    cin: '',
    diplome: ''
  });
  
  // Password change form
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      if (!authUser || !authUser.token) {
        setError('Utilisateur non connecté');
        setLoading(false);
        return;
      }

      // Decode token to get user ID
      const payload = JSON.parse(atob(authUser.token.split('.')[1]));
      const userId = payload.id;

      const response = await axios.get(`http://localhost:8082/api/profile/${userId}`, {
        headers: { Authorization: `Bearer ${authUser.token}` }
      });
      
      setUser(response.data);
      setProfileForm({
        prenom: response.data.prenom || '',
        nom: response.data.nom || '',
        email: response.data.email || '',
        dateNaissance: response.data.dateNaissance ? response.data.dateNaissance.split('T')[0] : '',
        telephone: response.data.telephone || '',
        adresse: response.data.adresse || '',
        poste: response.data.poste || '',
        departement: response.data.departement || '',
        cin: response.data.cin || '',
        diplome: response.data.diplome || ''
      });
      
      // Fetch email verification status
      await fetchEmailVerificationStatus(userId);
    } catch (err) {
      setError('Erreur lors du chargement du profil: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmailVerificationStatus = async (userId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:8082/api/email-verification/status/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEmailVerificationStatus(response.data);
    } catch (error) {
      console.error('Error fetching email verification status:', error);
    }
  };

  const handleSendVerificationEmail = async () => {
    setIsSendingVerification(true);
    try {
      if (!authUser || !authUser.token) {
        setError('Utilisateur non connecté');
        return;
      }
      const payload = JSON.parse(atob(authUser.token.split('.')[1]));
      const userId = payload.id;
      await axios.post(`http://localhost:8082/api/email-verification/send/${userId}`, {}, {
        headers: { Authorization: `Bearer ${authUser.token}` }
      });
      setSuccess('Email de vérification envoyé avec succès! Vérifiez votre boîte de réception.');
      await fetchEmailVerificationStatus(userId);
    } catch (error) {
      setError('Erreur lors de l\'envoi de l\'email de vérification: ' + (error.response?.data || error.message));
    } finally {
      setIsSendingVerification(false);
    }
  };

  const handleResendVerificationEmail = async () => {
    setIsSendingVerification(true);
    try {
      if (!authUser || !authUser.token) {
        setError('Utilisateur non connecté');
        return;
      }
      const payload = JSON.parse(atob(authUser.token.split('.')[1]));
      const userId = payload.id;
      await axios.post(`http://localhost:8082/api/email-verification/resend/${userId}`, {}, {
        headers: { Authorization: `Bearer ${authUser.token}` }
      });
      setSuccess('Email de vérification renvoyé avec succès! Vérifiez votre boîte de réception.');
      await fetchEmailVerificationStatus(userId);
    } catch (error) {
      setError('Erreur lors du renvoi de l\'email de vérification: ' + (error.response?.data || error.message));
    } finally {
      setIsSendingVerification(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      if (!authUser || !authUser.token) {
        setError('Utilisateur non connecté');
        return;
      }
      const payload = JSON.parse(atob(authUser.token.split('.')[1]));
      const userId = payload.id;
      const response = await axios.put(`http://localhost:8082/api/profile/${userId}`, profileForm, {
        headers: { Authorization: `Bearer ${authUser.token}` }
      });
      setUser(response.data);
      setSuccess('Profil mis à jour avec succès!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError('Erreur lors de la mise à jour du profil: ' + (error.response?.data || error.message));
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError('Les nouveaux mots de passe ne correspondent pas');
      return;
    }

    try {
      if (!authUser || !authUser.token) {
        setError('Utilisateur non connecté');
        return;
      }
      const payload = JSON.parse(atob(authUser.token.split('.')[1]));
      const userId = payload.id;
      await axios.post(`http://localhost:8082/api/profile/${userId}/change-password`, {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      }, {
        headers: { Authorization: `Bearer ${authUser.token}` }
      });
      setSuccess('Mot de passe changé avec succès!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError('Erreur lors du changement de mot de passe: ' + (error.response?.data || error.message));
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      if (!authUser || !authUser.token) {
        setError('Utilisateur non connecté');
        return;
      }
      const payload = JSON.parse(atob(authUser.token.split('.')[1]));
      const userId = payload.id;
      const response = await axios.post(`http://localhost:8082/api/profile/${userId}/upload-photo`, formData, {
        headers: {
          'Authorization': `Bearer ${authUser.token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      setUser(prev => ({ ...prev, profilePhotoUrl: response.data }));
      setSuccess('Photo de profil téléchargée avec succès!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError('Erreur lors du téléchargement de la photo: ' + (error.response?.data || error.message));
    }
  };

  if (loading) {
    return (
      <div className="profile-management">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Chargement de votre profil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-management" style={{ padding: '30px', maxWidth: '1200px', margin: '0 auto' }}>
      <h2 style={{ fontSize: '32px', fontWeight: '600', marginBottom: '30px', color: '#2c3e50', borderBottom: '3px solid #3498db', paddingBottom: '10px' }}>
        Gestion du Profil
      </h2>
      
      {error && (
        <div style={{ padding: '15px 20px', marginBottom: '25px', backgroundColor: '#f8d7da', border: '1px solid #f5c6cb', borderRadius: '8px', fontSize: '16px', fontWeight: '500' }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{ padding: '15px 20px', marginBottom: '25px', backgroundColor: '#d4edda', border: '1px solid #c3e6cb', borderRadius: '8px', fontSize: '16px', fontWeight: '500' }}>
          {success}
        </div>
      )}

      {/* Profile Header with Photo */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '40px', padding: '30px', backgroundColor: '#f8f9fa', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
        <div style={{ marginRight: '30px', textAlign: 'center' }}>
          {user?.profilePhotoUrl ? (
            <img 
              src={`http://localhost:8082${user.profilePhotoUrl}`} 
              alt="Profile" 
              style={{ width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover', border: '4px solid #3498db', boxShadow: '0 4px 15px rgba(52, 152, 219, 0.3)' }}
            />
          ) : (
            <div style={{ width: '120px', height: '120px', borderRadius: '50%', backgroundColor: '#e9ecef', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', border: '4px solid #dee2e6', fontSize: '48px', color: '#6c757d', fontWeight: 'bold' }}>
              {user?.prenom?.[0] || user?.email?.[0]?.toUpperCase()}
            </div>
          )}
          
          <div style={{ marginTop: '15px' }}>
            <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} id="photo-upload" />
            <label htmlFor="photo-upload" style={{ padding: '10px 20px', backgroundColor: '#3498db', color: 'white', borderRadius: '25px', cursor: 'pointer', display: 'inline-block', fontSize: '14px', fontWeight: '500', transition: 'all 0.3s ease', boxShadow: '0 2px 5px rgba(52, 152, 219, 0.3)' }}>
              Changer la photo
            </label>
          </div>
        </div>
        
        <div style={{ flex: 1 }}>
          <h3 style={{ fontSize: '24px', marginBottom: '10px', color: '#2c3e50', fontWeight: '600' }}>
            {user?.prenom} {user?.nom}
          </h3>
          <p style={{ fontSize: '16px', color: '#6c757d', marginBottom: '8px' }}>
            {user?.email}
          </p>
          <p style={{ fontSize: '14px', color: '#95a5a6', marginBottom: '5px' }}>
            Rôle: <span style={{ fontWeight: '600', color: '#3498db' }}>{user?.role}</span>
          </p>
          <p style={{ fontSize: '14px', color: '#95a5a6' }}>
            Statut: <span style={{ fontWeight: '600', color: user?.statut ? '#27ae60' : '#f39c12' }}>
              {user?.statut ? 'Actif' : 'Inactif'}
            </span>
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', marginBottom: '30px', borderBottom: '2px solid #e9ecef' }}>
        <button
          onClick={() => setActiveSection('profile')}
          style={{ padding: '15px 25px', backgroundColor: activeSection === 'profile' ? '#3498db' : 'transparent', color: activeSection === 'profile' ? 'white' : '#6c757d', border: 'none', borderRadius: '8px 8px 0 0', cursor: 'pointer', fontSize: '16px', fontWeight: '500', transition: 'all 0.3s ease', borderBottom: activeSection === 'profile' ? '3px solid #2980b9' : 'none' }}
        >
          Informations du Profil
        </button>
        
        <button
          onClick={() => setActiveSection('security')}
          style={{ padding: '15px 25px', backgroundColor: activeSection === 'security' ? '#3498db' : 'transparent', color: activeSection === 'security' ? 'white' : '#6c757d', border: 'none', borderRadius: '8px 8px 0 0', cursor: 'pointer', fontSize: '16px', fontWeight: '500', transition: 'all 0.3s ease', borderBottom: activeSection === 'security' ? '3px solid #2980b9' : 'none', marginLeft: '10px' }}
        >
          Sécurité
        </button>
      </div>

      {/* Content Sections */}
      {activeSection === 'profile' && (
        <div style={{ padding: '30px', backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 2px 15px rgba(0,0,0,0.1)' }}>
          <h3 style={{ fontSize: '20px', marginBottom: '25px', color: '#2c3e50', fontWeight: '600' }}>
            Informations du Profil
          </h3>
          
          <form onSubmit={handleProfileUpdate}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px', marginBottom: '25px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#495057' }}>Prénom</label>
                <input
                  type="text"
                  value={profileForm.prenom}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, prenom: e.target.value }))}
                  style={{ width: '100%', padding: '12px 15px', border: '2px solid #e9ecef', borderRadius: '8px', fontSize: '15px', transition: 'border-color 0.3s ease' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#495057' }}>Nom</label>
                <input
                  type="text"
                  value={profileForm.nom}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, nom: e.target.value }))}
                  style={{ width: '100%', padding: '12px 15px', border: '2px solid #e9ecef', borderRadius: '8px', fontSize: '15px', transition: 'border-color 0.3s ease' }}
                />
              </div>
            </div>
            
            <div style={{ marginBottom: '25px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#495057' }}>Adresse Email</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, email: e.target.value }))}
                  style={{ width: '100%', padding: '12px 15px', border: '2px solid #e9ecef', borderRadius: '8px', fontSize: '15px', transition: 'border-color 0.3s ease', paddingRight: emailVerificationStatus.isVerified ? '120px' : '140px' }}
                />
                <div style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  {emailVerificationStatus.isVerified ? (
                    <span style={{ color: '#28a745', fontSize: '12px', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <span style={{ fontSize: '16px' }}>✓ Vérifié</span>
                    </span>
                  ) : emailVerificationStatus.hasPendingVerification ? (
                    <button
                      onClick={handleResendVerificationEmail}
                      disabled={isSendingVerification}
                      style={{ padding: '5px 10px', backgroundColor: isSendingVerification ? '#6c757d' : '#ffc107', color: '#212529', border: 'none', borderRadius: '4px', fontSize: '11px', cursor: isSendingVerification ? 'not-allowed' : 'pointer', fontWeight: '500' }}
                    >
                      {isSendingVerification ? 'Envoi...' : 'Renvoyer'}
                    </button>
                  ) : (
                    <button
                      onClick={handleSendVerificationEmail}
                      disabled={isSendingVerification}
                      style={{ padding: '5px 10px', backgroundColor: isSendingVerification ? '#6c757d' : '#007bff', color: 'white', border: 'none', borderRadius: '4px', fontSize: '11px', cursor: isSendingVerification ? 'not-allowed' : 'pointer', fontWeight: '500' }}
                    >
                      {isSendingVerification ? 'Envoi...' : 'Vérifier'}
                    </button>
                  )}
                </div>
              </div>
              {!emailVerificationStatus.isVerified && (
                <div style={{ marginTop: '5px', fontSize: '12px', color: emailVerificationStatus.isExpired ? '#dc3545' : '#6c757d' }}>
                  {emailVerificationStatus.isExpired 
                    ? 'Le lien de vérification a expiré. Veuillez en demander un nouveau.'
                    : 'Vérifiez votre email pour le lien de vérification.'
                  }
                </div>
              )}
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px', marginBottom: '25px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#495057' }}>Date de Naissance</label>
                <input
                  type="date"
                  value={profileForm.dateNaissance}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, dateNaissance: e.target.value }))}
                  style={{ width: '100%', padding: '12px 15px', border: '2px solid #e9ecef', borderRadius: '8px', fontSize: '15px', transition: 'border-color 0.3s ease' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#495057' }}>Téléphone</label>
                <input
                  type="tel"
                  value={profileForm.telephone}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, telephone: e.target.value }))}
                  style={{ width: '100%', padding: '12px 15px', border: '2px solid #e9ecef', borderRadius: '8px', fontSize: '15px', transition: 'border-color 0.3s ease' }}
                />
              </div>
            </div>

            <div style={{ marginBottom: '25px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#495057' }}>Adresse</label>
              <input
                type="text"
                value={profileForm.adresse}
                onChange={(e) => setProfileForm(prev => ({ ...prev, adresse: e.target.value }))}
                style={{ width: '100%', padding: '12px 15px', border: '2px solid #e9ecef', borderRadius: '8px', fontSize: '15px', transition: 'border-color 0.3s ease' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px', marginBottom: '25px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#495057' }}>Poste</label>
                <input
                  type="text"
                  value={profileForm.poste}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, poste: e.target.value }))}
                  style={{ width: '100%', padding: '12px 15px', border: '2px solid #e9ecef', borderRadius: '8px', fontSize: '15px', transition: 'border-color 0.3s ease' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#495057' }}>Département</label>
                <input
                  type="text"
                  value={profileForm.departement}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, departement: e.target.value }))}
                  style={{ width: '100%', padding: '12px 15px', border: '2px solid #e9ecef', borderRadius: '8px', fontSize: '15px', transition: 'border-color 0.3s ease' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px', marginBottom: '30px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#495057' }}>CIN</label>
                <input
                  type="text"
                  value={profileForm.cin}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, cin: e.target.value }))}
                  style={{ width: '100%', padding: '12px 15px', border: '2px solid #e9ecef', borderRadius: '8px', fontSize: '15px', transition: 'border-color 0.3s ease' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#495057' }}>Diplôme</label>
                <input
                  type="text"
                  value={profileForm.diplome}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, diplome: e.target.value }))}
                  style={{ width: '100%', padding: '12px 15px', border: '2px solid #e9ecef', borderRadius: '8px', fontSize: '15px', transition: 'border-color 0.3s ease' }}
                />
              </div>
            </div>
            
            <button
              type="submit"
              style={{ padding: '12px 30px', backgroundColor: '#3498db', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '16px', fontWeight: '500', transition: 'all 0.3s ease', boxShadow: '0 2px 5px rgba(52, 152, 219, 0.3)' }}
            >
              Mettre à jour le profil
            </button>
          </form>
        </div>
      )}

      {activeSection === 'security' && (
        <div style={{ padding: '30px', backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 2px 15px rgba(0,0,0,0.1)' }}>
          <h3 style={{ fontSize: '20px', marginBottom: '25px', color: '#2c3e50', fontWeight: '600' }}>
            Changer le mot de passe
          </h3>
          
          <form onSubmit={handlePasswordChange}>
            <div style={{ marginBottom: '25px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#495057' }}>Mot de passe actuel</label>
              <input
                type="password"
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                required
                style={{ width: '100%', padding: '12px 15px', border: '2px solid #e9ecef', borderRadius: '8px', fontSize: '15px', transition: 'border-color 0.3s ease' }}
              />
            </div>
            
            <div style={{ marginBottom: '25px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#495057' }}>Nouveau mot de passe</label>
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                required
                style={{ width: '100%', padding: '12px 15px', border: '2px solid #e9ecef', borderRadius: '8px', fontSize: '15px', transition: 'border-color 0.3s ease' }}
              />
            </div>
            
            <div style={{ marginBottom: '30px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#495057' }}>Confirmer le nouveau mot de passe</label>
              <input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                required
                style={{ width: '100%', padding: '12px 15px', border: '2px solid #e9ecef', borderRadius: '8px', fontSize: '15px', transition: 'border-color 0.3s ease' }}
              />
            </div>
            
            <button
              type="submit"
              style={{ padding: '12px 30px', backgroundColor: '#27ae60', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '16px', fontWeight: '500', transition: 'all 0.3s ease', boxShadow: '0 2px 5px rgba(39, 174, 96, 0.3)' }}
            >
              Changer le mot de passe
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default ProfileManagement;
