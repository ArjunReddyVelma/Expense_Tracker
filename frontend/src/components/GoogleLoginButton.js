import { useEffect, useRef } from "react";

function GoogleLoginButton({ onSuccess, onError, isLoading }) {
  const googleButtonRef = useRef(null);

  useEffect(() => {
    // Load Google Identity Services library
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;

    document.head.appendChild(script);

    script.onload = () => {
      if (window.google && googleButtonRef.current) {
        window.google.accounts.id.initialize({
          client_id: process.env.REACT_APP_GOOGLE_CLIENT_ID,
          callback: handleGoogleResponse
        });

        // Render the Google Sign-In button
        window.google.accounts.id.renderButton(googleButtonRef.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: "signin"
        });
      }
    };

    return () => {
      document.head.removeChild(script);
    };
  }, []);

  const handleGoogleResponse = async (response) => {
    try {
      if (!response.credential) {
        onError("Failed to get Google credential");
        return;
      }

      onSuccess(response.credential);
    } catch (error) {
      onError(error.message || "Google Sign-In failed");
    }
  };

  return (
    <div className="google-login-container">
      <div ref={googleButtonRef} disabled={isLoading} />
    </div>
  );
}

export default GoogleLoginButton;
