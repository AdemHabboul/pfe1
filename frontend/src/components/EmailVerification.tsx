import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const EmailVerification = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('loading'); // loading, success, error
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verifyEmail = async () => {
      const token = searchParams.get('token');
      
      console.log('EmailVerification: Token from URL:', token);
      
      if (!token) {
        console.log('EmailVerification: No token found');
        setStatus('error');
        setMessage('Lien de vérification invalide. Aucun jeton fourni.');
        return;
      }

      try {
        console.log('EmailVerification: Making request to verify token:', token);
        const response = await axios.get(`http://localhost:8082/api/email-verification/verify?token=${token}`);
        console.log('EmailVerification: Response received:', response.data);
        
        if (response.data.success) {
          setStatus('success');
          setMessage('Votre email a été vérifié avec succès! Vous pouvez maintenant vous connecter à votre compte.');
        } else {
          setStatus('error');
          setMessage(response.data.message || 'La vérification de l\'email a échoué.');
        }
      } catch (error: any) {
        console.log('EmailVerification: Error occurred:', error);
        console.log('EmailVerification: Error response:', error.response?.data);
        setStatus('error');
        setMessage('Lien de vérification invalide ou expiré. Veuillez demander un nouvel email de vérification.');
      }
    };

    verifyEmail();
  }, [searchParams]);

  const handleGoToLogin = () => {
    navigate('/login');
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      backgroundColor: '#f5f5f5',
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '10px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        width: '100%',
        maxWidth: '500px',
        textAlign: 'center'
      }}>
        <div style={{
          fontSize: '48px',
          marginBottom: '20px'
        }}>
          {status === 'loading' && 'Chargement...'}
          {status === 'success' && 'Email Vérifié!'}
          {status === 'error' && 'Échec de la Vérification'}
        </div>
        
        <div style={{
          fontSize: '18px',
          color: status === 'success' ? '#28a745' : status === 'error' ? '#dc3545' : '#6c757d',
          marginBottom: '30px',
          lineHeight: '1.5'
        }}>
          {message}
        </div>
        
        {status !== 'loading' && (
          <button
            onClick={handleGoToLogin}
            style={{
              padding: '12px 30px',
              backgroundColor: status === 'success' ? '#28a745' : '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              fontSize: '16px',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'background-color 0.3s'
            }}
            onMouseOver={(e: any) => e.target.style.backgroundColor = status === 'success' ? '#218838' : '#0056b3'}
            onMouseOut={(e: any) => e.target.style.backgroundColor = status === 'success' ? '#28a745' : '#007bff'}
          >
            Aller à la page de connexion
          </button>
        )}
        
        {status === 'error' && (
          <p style={{
            marginTop: '20px',
            fontSize: '14px',
            color: '#6c757d'
          }}>
            Si vous continuez à avoir des problèmes, veuillez contacter le support ou demander un nouvel email de vérification depuis votre page de profil.
          </p>
        )}
      </div>
    </div>
  );
};

export default EmailVerification;
