// Mobile panel management
let mobilePanel = {
    isExpanded: false,
    panel: null,
    toggle: null
};

// Global state management
let isScreenSharing = false;
let currentModel = 'deepseek-r1';
let isRecording = false;
let isListening = false; // New state variable for voice listening
let speechRecognition = null;
let speechSynthesis = window.speechSynthesis;
let lowBandwidthMode = false; // New state variable for bandwidth mode

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    // Removed initializeMobilePanel from here - setupResponsiveLayout handles initial state
    initializeAudioVisualizer();
    initializeSpeechRecognition();
    initializeVoiceFAB(); // Initialize voice FAB
    initializeWebRTC();
    autoScrollChat();
    setupMobilePanelGestures(); // Initialize mobile gestures
    setupResponsiveLayout(); // Initialize layout on load

    // Welcome message
    setTimeout(() => {
        addSystemMessage('LOG_ON AI initialized successfully. Voice-first business intelligence ready.');
    }, 1000);
});

/**
 * Manages mobile panel state with precise touch handling
 * @param {boolean} forceState - Optional state to force (true=open, false=closed)
 */
function toggleMobilePanel(forceState) {
    mobilePanel.panel = document.getElementById('leftPanel'); // Ensure panel element is referenced
    if (!mobilePanel.panel) return; // Exit if panel not found

    const isExpanded = mobilePanel.panel.classList.contains('expanded');
    const targetState = forceState !== undefined ? forceState : !isExpanded;

    // Apply state with precise animation timing
    if (targetState) {
        mobilePanel.panel.classList.add('expanded');
        document.body.style.overflow = 'hidden';
        // Haptic feedback where supported
        if (navigator.vibrate) navigator.vibrate(15);
    } else {
        mobilePanel.panel.classList.remove('expanded');
        document.body.style.overflow = '';
    }

    mobilePanel.isExpanded = targetState; // Update internal state

    // Update ARIA attributes for accessibility
    if (mobilePanel.panel.hasAttribute('aria-expanded')) {
    mobilePanel.panel.setAttribute('aria-expanded', targetState);
    }
}

/**
 * Handles touch gestures for mobile interface
 * @param {TouchEvent} event - The touch event to process
 */
function setupMobilePanelGestures() {
  let touchStartY = 0;
  const panel = document.getElementById('leftPanel');
  const chatContainer = document.querySelector('.chat-container'); // Get chat container for scroll

   if (!panel || !chatContainer) {
       console.error("Panel or chat container not found for gesture setup.");
       return;
   }

  // Touchstart to record initial Y position
  document.addEventListener('touchstart', (e) => {
    // Only record start if it's within the control panel area (handle or bottom part)
    // or if the panel is already expanded.
    if (window.innerWidth < 768) {
         const panelHandle = panel.querySelector('.panel-handle');
         const panelRect = panel.getBoundingClientRect();

         const touchY = e.touches[0].clientY;

         // Check if touch starts near the bottom (to open)
         const nearBottom = touchY > window.innerHeight - 100;
         // Check if touch starts inside the panel (to close when expanded)
         const insidePanel = touchY >= panelRect.top && touchY <= panelRect.bottom;
         // Check if touch starts on the handle itself
         const onHandle = panelHandle && e.target === panelHandle;

         if (nearBottom || panel.classList.contains('expanded') || insidePanel || onHandle) {
            touchStartY = touchY;
         }
    }
  }, { passive: true }); // Use passive true for touchstart for better scroll performance initially

  // Touchend to determine swipe direction and trigger action
  document.addEventListener('touchend', (e) => {
    // Only process touchend if a touchstart was recorded
    if (touchStartY === 0 || window.innerWidth >= 768) return;

    const touchEndY = e.changedTouches[0].clientY;
    const deltaY = touchStartY - touchEndY;
    const threshold = 50; // pixels for gesture recognition

    // Swipe up (deltaY > 0)
    if (deltaY > threshold && !panel.classList.contains('expanded')) {
        // Only expand if swipe originates from near the bottom
         if (touchStartY > window.innerHeight - 100) {
            toggleMobilePanel(true);
            // Haptic feedback for expanding
            if (navigator.vibrate) navigator.vibrate(15);
         }
    }
    // Swipe down (deltaY < 0)
    else if (deltaY < -threshold && panel.classList.contains('expanded')) {
        // Collapse if swipe originates from anywhere within the panel area
        const panelRect = panel.getBoundingClientRect();
        const touchStartWithinPanel = touchStartY >= panelRect.top && touchStartY <= panelRect.bottom;
        if (touchStartWithinPanel) {
             toggleMobilePanel(false);
             // Haptic feedback for collapsing
            if (navigator.vibrate) navigator.vibrate(15);
        }
    }

    // Reset touch start Y
    touchStartY = 0;
  });

  // Auto-collapse when scrolling chat down more than 20px while panel is expanded
  chatContainer.addEventListener('scroll', () => {
    if (panel.classList.contains('expanded') && chatContainer.scrollTop > 20) {
       toggleMobilePanel(false);
    }
  });

    // Prevent default touch behavior for vertical swipes
    if (event.cancelable) {
         event.preventDefault();
     }

    const touch = event.touches[0];
    const isExpanded = mobilePanel.panel.classList.contains('expanded');
    const threshold = 50; // pixels for gesture recognition

    // Initialize startY on touchstart
    if (event.type === 'touchstart') {
        mobilePanel.startY = touch.clientY;
    }

     // Prevent panel from capturing vertical scroll when collapsed
     if (!isExpanded && event.type === 'touchmove') {
         event.preventDefault();
     }

     // Auto-collapse when user scrolls chat content > 20px (Implement this logic separately if needed)
     // For example, in the chat container's scroll event listener
}


/**
 * Updates the UI state based on the voice recognition status.
 * @param {boolean} isActive - True if voice recognition is active, false otherwise.
 */
function updateVoiceUIState(isActive) {
    const voiceFab = document.querySelector('.voice-fab'); // Assuming .voice-fab is the class for your voice control FAB
    const micIndicator = document.querySelector('.mic-indicator'); // Using existing mic indicator
    const micLabel = document.querySelector('.mic-label'); // Using existing mic label

    if (!voiceFab || !micIndicator || !micLabel) {
        console.error("Voice UI elements not found.");
        return;
    }

    if (isActive) {
        isListening = true; // Update new state variable
        voiceFab.classList.add('active');
        micIndicator.style.background = '#10b981'; // Green
        micIndicator.style.animation = 'pulse 2s infinite';
        micLabel.textContent = 'Microphone (Listening...)';
        voiceFab.setAttribute('aria-label', 'Stop Voice Recognition'); // Update ARIA label
        // Start waveform and pulse animations (CSS handles animations based on .active class)
    } else {
        isListening = false; // Update new state variable

        voiceFab.classList.remove('active');
        micIndicator.style.background = '#6b7280'; // Gray
        micIndicator.style.animation = 'none';
        micLabel.textContent = 'Internal Microphone (Core Audio)';
        // Stop waveform and pulse animations (CSS handles animations based on .active class)
    }
}

/**
 * Sets up the responsive layout based on the current viewport size.
 */
function setupResponsiveLayout() {
    mobilePanel.panel = document.getElementById('leftPanel'); // Ensure panel element is referenced
    if (!mobilePanel.panel) return; // Exit if panel not found

    const viewportWidth = window.innerWidth;

    if (viewportWidth < 768) {
        // Mobile layout
        mobilePanel.panel.classList.remove('tablet', 'desktop');
        mobilePanel.panel.classList.add('mobile');
        mobilePanel.panel.setAttribute('role', 'dialog'); // Add role for accessibility
        mobilePanel.panel.setAttribute('aria-modal', 'true'); // Indicate it's a modal
        // Ensure panel is collapsed by default on mobile load
        toggleMobilePanel(false);
        document.querySelector('.right-panel').style.paddingBottom = '140px'; // Adjust chat padding for mobile panel
         document.querySelector('.mobile-view-toggle').style.display = 'block'; // Show mobile toggle
         document.querySelector('.status-dot').style.bottom = '90px'; // Reposition status dot
         document.querySelector('.voice-fab').style.display = 'flex'; // Show voice FAB on mobile
    } else if (viewportWidth >= 768 && viewportWidth < 1024) {
        // Tablet layout
        mobilePanel.panel.classList.remove('mobile', 'desktop');
        mobilePanel.panel.classList.add('tablet');
        mobilePanel.panel.removeAttribute('role'); // Remove modal role
        mobilePanel.panel.removeAttribute('aria-modal');
        toggleMobilePanel(false); // Ensure panel is collapsed on tablet (CSS handles width)
        document.querySelector('.right-panel').style.paddingBottom = '0'; // Reset chat padding
         document.querySelector('.mobile-view-toggle').style.display = 'none'; // Hide mobile toggle
         document.querySelector('.status-dot').style.bottom = '30px'; // Reset status dot position
         document.querySelector('.voice-fab').style.display = 'none'; // Hide voice FAB on tablet/desktop
    } else {
        // Desktop layout
        mobilePanel.panel.classList.remove('mobile', 'tablet');
        mobilePanel.panel.classList.add('desktop');
        mobilePanel.panel.removeAttribute('role'); // Remove modal role
        mobilePanel.panel.removeAttribute('aria-modal');
        document.querySelector('.right-panel').style.paddingBottom = '0'; // Reset chat padding
         document.querySelector('.mobile-view-toggle').style.display = 'none'; // Hide mobile toggle
         document.querySelector('.status-dot').style.bottom = '30px'; // Reset status dot position
    }
}


// Audio Visualizer (Keep existing implementation)
function initializeAudioVisualizer() {
    const bars = document.querySelectorAll('.audio-visualizer .bar'); // Target bars specifically within audio-visualizer
     const animateBars = () => {
            const randomHeight = Math.random() * 40 + 10;
            bar.style.height = randomHeight + 'px';
        });
    }

    // Using requestAnimationFrame for smoother animation and better performance
    let animationFrameId;
    const startAnimation = () => {
        if (!isRecording) return;
        animateBars();
        animationFrameId = requestAnimationFrame(startAnimation);
    }
    const stopAnimation = () => {
        if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
        }
        // Optionally reset bars to a base height when not recording
         bars.forEach(bar => bar.style.height = '10px');
    }

    // Listen for voice recording status changes
     // This assumes updateVoiceUIState is triggered correctly
     // A more direct approach would be using SpeechRecognition events

     // Start/stop animation based on recording state
     // This needs refinement based on how isRecording is updated
     // For now, let's add a simple check
     setInterval(() => {
         if (isRecording && !animationFrameId) {
             startAnimation();
         } else if (!isRecording && animationFrameId) {
             stopAnimation();
         }
     }, 200); // Check state periodically
}

// REPLACE existing audio visualizer logic in initializeAudioVisualizer with this dedicated Voice FAB function
function initializeVoiceFAB() {
  const voiceFAB = document.createElement('button'); // Use button for accessibility
  voiceFAB.className = 'voice-fab';
  voiceFAB.innerHTML = '<i class="fas fa-microphone"></i><span class="visually-hidden">Toggle Voice Recognition</span>'; // Add accessible label
  voiceFAB.setAttribute('aria-label', 'Start Voice Recognition'); // Initial ARIA label
  voiceFAB.setAttribute('aria-pressed', 'false'); // ARIA pressed state
  voiceFAB.style.display = 'none'; // Initially hidden, shown by responsive layout

  // Add visualizer bars inside FAB
  const visualizer = document.createElement('div');
  visualizer.className = 'voice-visualizer';

  for (let i = 0; i < 8; i++) {
    const bar = document.createElement('div');
    bar.className = 'voice-bar';
    visualizer.appendChild(bar);
  }

  voiceFAB.appendChild(visualizer);
  document.body.appendChild(voiceFAB);

  // Toggle voice recognition on FAB click
  voiceFAB.addEventListener('click', () => {
    if (isListening) {
      stopListening(); // Call stopListening function
    } else {
      startListening(); // Call startListening function
    }
  });

  // Update FAB state based on recognition (This is handled by updateVoiceUIState now)

  // Animate visualizer
  let animationFrame;
  function animateVisualizer() {
    const bars = voiceFAB.querySelectorAll('.voice-bar');
    if (isListening && bars.length > 0) {
      bars.forEach(bar => {
        // Animate height using transform: scaleY for performance
        const scaleY = Math.random() * 0.8 + 0.2; // Scale between 0.2 and 1.0 (relative to 60% initial height)
        bar.style.transform = `scaleY(${scaleY})`;
         bar.style.opacity = scaleY * 0.8 + 0.2; // Adjust opacity with height
      });
    } else {
        // Reset bars when not listening
        bars.forEach(bar => {
             bar.style.transform = 'scaleY(0.1)';
             bar.style.opacity = '0.2';
        });
    }
    animationFrame = requestAnimationFrame(animateVisualizer);
  }
  animateVisualizer(); // Start the animation loop
}

// Placeholder functions for start/stop listening - integrate your SpeechRecognition start/stop here
function startListening() {
    if (speechRecognition) {
        speechRecognition.start();
         updateVoiceUIState(true);
         addSystemMessage('Listening started...');
         // Haptic feedback for starting
         if (navigator.vibrate) navigator.vibrate([10, 30, 10]);
    } else {
        addSystemMessage('Speech recognition not available.');
    }
}

function stopListening() {
     if (speechRecognition) {
         speechRecognition.stop();
          updateVoiceUIState(false);
          addSystemMessage('Listening stopped.');
           // Haptic feedback for stopping
         if (navigator.vibrate) navigator.vibrate([30, 10, 30]);
     }
     // updateVoiceUIState(false) is also called by onend, but calling here ensures immediate UI feedback
}


// AI Model Management (Keep existing implementation)
function changeModel() {
    const select = document.getElementById('modelSelect');
    const agentInfo = document.querySelector('.agent-info');
    // Assuming updateVoiceUIState is called when recording starts/stops
    // You might need to add event listeners or observers if the recording state changes elsewhere
    // For now, we'll assume isRecording is updated correctly.
    // A more robust solution would involve listening to the SpeechRecognition events directly.
}


// AI Model Management (Keep existing implementation)
function changeModel() {
    const select = document.getElementById('modelSelect');
    const agentInfo = document.querySelector('.agent-info');
    currentModel = select.value;

    const modelNames = {
        'deepseek-r1': 'DeepSeek R1 Reasoning',
        'gpt-4': 'GPT-4 Turbo',
        'claude-3-opus': 'Claude 3 Opus',
        'gemini-pro': 'Gemini Pro',
        'llama-3': 'Llama 3 70B',
        'mistral-large': 'Mistral Large',
        'palm-2': 'PaLM 2',
        'custom': 'Custom Enterprise Model'
    };

    agentInfo.textContent = `Voice-Agent with ${modelNames[currentModel]}`;
    addSystemMessage(`Switched to ${modelNames[currentModel]} model`);
}

// Voice Management (Keep existing implementation, add TTS voice logic)
function changeVoice() {
    const select = document.querySelector('.voice-dropdown');
    const selectedVoiceName = select.value;
    addSystemMessage(`Voice changed to: ${selectedVoiceName}`);

    // Find the selected voice for TTS
    const voices = speechSynthesis.getVoices();
    const selectedVoice = voices.find(voice => voice.name === selectedVoiceName);

    // Test TTS with new voice
    if (speechSynthesis && selectedVoice) {
        const utterance = new SpeechSynthesisUtterance('Voice changed successfully');
        utterance.voice = selectedVoice;
        utterance.rate = 0.9;
        utterance.pitch = 1;
        speechSynthesis.speak(utterance);
    } else if (speechSynthesis) {
         addSystemMessage(`Voice "${selectedVoiceName}" not found. Using default.`);
         const utterance = new SpeechSynthesisUtterance('Voice change requested but not found.');
         speechSynthesis.speak(utterance);
    } else {
         addSystemMessage('Text-to-speech not supported in this browser.');
    }
}

// Video Source Management (Keep existing implementation, add video control visibility logic)
// Modified function to integrate context-aware video management
function changeVideoSource() {
    const select = document.querySelector('.video-dropdown');
    const preview = document.getElementById('videoPreview');
    const videoSection = document.querySelector('.video-section');
    const videoBtn = document.querySelector('.video-btn');

    const selectedSource = select.value;

    switch(selectedSource) {
        case 'Screen Share':
        case 'Webcam':
        case 'External Camera':
        case 'Mobile Camera':
            preview.textContent = `Click to start ${selectedSource.toLowerCase()}`;
            preview.style.display = 'flex'; // Show preview placeholder
            videoBtn.style.display = 'inline-block'; // Show video toggle button
            videoSection.style.display = 'block'; // Ensure video section is visible (if it was hidden)
            break;
        case 'None (Audio Only)':
            preview.textContent = 'Audio-only mode active';
            preview.style.display = 'none'; // Hide preview
            videoBtn.style.display = 'none'; // Hide video toggle button
             if (isScreenSharing) stopScreenSharing(); // Stop sharing if active

            // Let's hide the whole section for now based on "collapses video section completely"
            videoSection.style.display = 'none';
            break;
    }

    addSystemMessage(`Video source changed to: ${selectedSource}`);
}

// Speech Recognition Setup (Keep existing implementation, integrate updateVoiceUIState)
function initializeSpeechRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        speechRecognition = new SpeechRecognition();

        speechRecognition.continuous = true;
        speechRecognition.interimResults = true;
        speechRecognition.lang = 'en-US'; // Consider making this configurable

        speechRecognition.onstart = function() {
            isRecording = true;
            updateVoiceUIState(true); // Update UI on start
             // Haptic feedback for start (redundant if startListening calls it)
        };

        speechRecognition.onend = function() {
            isRecording = false;
            updateVoiceUIState(false); // Update UI on end
             // Haptic feedback for end (redundant if stopListening calls it)
        }

        speechRecognition.onresult = function(event) {
            let finalTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcript;
                }
            }

            if (finalTranscript) {
                addUserMessage(finalTranscript);
                processUserInput(finalTranscript);
            }
        };

        speechRecognition.onerror = function(event) {
            console.error('Speech recognition error:', event.error);
            addSystemMessage(`Speech recognition error: ${event.error}`);
            isRecording = false; // Ensure state is reset on error
             updateVoiceUIState(false); // Ensure UI is reset on error
        };
    } else {
        addSystemMessage('Speech recognition not supported in this browser');
    }
}

// WebRTC Screen Sharing (Keep existing implementation, add error handling and analysis call)
function initializeWebRTC() {
    const videoBtn = document.querySelector('.video-btn');
    const videoPreview = document.getElementById('videoPreview');

    if (!videoBtn || !videoPreview) {
        console.error("Video elements not found.");
        return;
    }

    videoBtn.addEventListener('click', async function() {
        if (!isScreenSharing) {
            try {
                const stream = await navigator.mediaDevices.getDisplayMedia({
                    video: { mediaSource: 'screen' },
                    audio: true // Request audio from screen share as well
                });

                // Create video element for preview
                const video = document.createElement('video');
                video.srcObject = stream;
                video.autoplay = true;
                video.muted = true; // Mute local playback to prevent echo
                video.style.width = '100%';
                video.style.height = '100%';
                video.style.objectFit = 'cover';

                videoPreview.innerHTML = '';
                videoPreview.appendChild(video);

                isScreenSharing = true;
                videoBtn.textContent = '⏹️';
                videoBtn.setAttribute('aria-label', 'Stop screen sharing');
                 videoPreview.setAttribute('aria-label', 'Screen sharing active');
                addSystemMessage('Screen sharing started');

                // Handle stream end (user clicks browser's stop button or tab closes)
                stream.getVideoTracks()[0].onended = function() {
                    stopScreenSharing();
                };

                // Analyze screen content
                analyzeScreenContent(video);

            } catch (err) {
                console.error('Error starting screen share:', err);
                addSystemMessage(`Failed to start screen sharing: ${err.name}`); // More specific error message
                // Handle specific errors like NotAllowedError (user denied permission)
                if (err.name === 'NotAllowedError') {
                     addSystemMessage('Screen sharing permission denied. Please grant permission in your browser settings.');
                }
            }
        } else {
            stopScreenSharing();
        }
    });
}

function stopScreenSharing() {
    const videoBtn = document.querySelector('.video-btn');
    const videoPreview = document.getElementById('videoPreview');

     if (!videoBtn || !videoPreview) {
        console.error("Video elements not found for stopping.");
        return;
    }

    // Stop the stream tracks
    const videoElement = videoPreview.querySelector('video');
    if (videoElement && videoElement.srcObject) {
        videoElement.srcObject.getTracks().forEach(track => track.stop());
    }

    isScreenSharing = false;
    videoBtn.textContent = '📹';
    videoBtn.setAttribute('aria-label', 'Start screen sharing');
     videoPreview.setAttribute('aria-label', 'Video preview area');
    videoPreview.innerHTML = 'Click to start screen sharing'; // Reset preview content
    addSystemMessage('Screen sharing stopped');
}

// Screen Content Analysis (Keep existing implementation, add placeholder/loading state)
function analyzeScreenContent(videoElement) {
     if (!isScreenSharing || !videoElement) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const videoPreview = document.getElementById('videoPreview');

    function captureFrame() {
        if (!isScreenSharing) return; // Stop if sharing ended

        if (videoElement.readyState < videoElement.HAVE_METADATA) {
             requestAnimationFrame(captureFrame); // Wait for video to load
             return;
        }

        canvas.width = videoElement.videoWidth;
        canvas.height = videoElement.videoHeight;
        ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height); // Draw at element size

        // Convert to base64 for analysis
        const imageData = canvas.toDataURL('image/jpeg', 0.8); // Adjust quality as needed

        // Simulate AI analysis with loading state
        videoPreview.classList.add('analyzing'); // Add a class for visual indication
        addSystemMessage('Analyzing screen content...'); // Indicate analysis is happening

        // Simulate network request and analysis time
        setTimeout(() => {
            if (!isScreenSharing) return; // Stop if sharing ended during analysis

            const analyses = [
                "Analyzing the spreadsheet. I see a trend of increasing sales in Q3.",
                "Detected a presentation slide about market penetration in East Africa. Key points noted.",
                "Reviewing the document. It appears to be a proposal for a new agricultural initiative.",
                "Identifying key financial figures in the report on your screen. Focus seems to be on mobile money transactions.",
                "Scanning the code editor. It looks like you're working on a logistics optimization algorithm."
            ];

            const randomAnalysis = analyses[Math.floor(Math.random() * analyses.length)];
            addAgentMessage(`[Analysis] ${randomAnalysis}`); // Add analysis prefix

            videoPreview.classList.remove('analyzing'); // Remove loading class

            // Capture next frame in 10 seconds (throttle frequent analysis)
            setTimeout(captureFrame, 10000);
        }, Math.random() * 5000 + 3000); // Simulate variable analysis time

    }

     // Start capturing after video loads and is playing
     videoElement.addEventListener('play', function() {
         requestAnimationFrame(captureFrame);
     });

     // If video is already playing (e.g., re-calling function), start immediately
     if (videoElement.readyState >= videoElement.HAVE_METADATA && !videoElement.paused) {
         requestAnimationFrame(captureFrame);
     }

}

// ADD business terminology processing
function processBusinessTerms(text) {
  const africanBusinessTerms = [
    'agri-business', 'mobile money', 'off-grid energy',
    'fintech', 'last mile delivery', 'mobile banking',
    'renewable energy', 'cashless economy', 'digital wallet',
    'safaricom', 'm-pesa', 'ecocash', 'wave mobile money', // Example company/service names
    'lekki deep sea port', 'standard gauge railway', // Example infrastructure
    'cbfc africa', 'absa', 'stanbic', // Example banks
     'smes', 'informal economy', 'value chains', 'local sourcing' // Other relevant terms
  ];

  let processedText = text;
  africanBusinessTerms.forEach(term => {
    // Use word boundaries (\b) to match whole words and case-insensitive flag (i)
    // Escape special characters in the term if necessary (though unlikely for these terms)
    const regex = new RegExp(`\\b(${term})\\b`, 'gi');
    // Wrap the matched term (captured in group 1) with the span
    processedText = processedText.replace(regex,
      `<span class="business-term">$1</span>`);
  });

  return processedText;
}

// Message Management (Keep existing implementation, add potential swipe/long-press logic)
function addUserMessage(text) {
    const chatContainer = document.querySelector('.chat-container');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message user';

    const bubbleDiv = document.createElement('div');
    bubbleDiv.className = 'message-bubble';
    bubbleDiv.textContent = text;
    bubbleDiv.setAttribute('role', 'button'); // Add role for accessibility
    bubbleDiv.setAttribute('aria-label', `Your message: ${text}. Swipe left to edit.`); // Add ARIA label

    messageDiv.appendChild(bubbleDiv);
    chatContainer.appendChild(messageDiv);
    autoScrollChat();

    // Add swipe listener for editing (simplified)
    // This needs a more robust touch/pointer event handler to track movement
    bubbleDiv.addEventListener('swipeleft', () => {
        addSystemMessage("Edit functionality not fully implemented yet.");
        // Implement actual editing logic here
    });
}

function addAgentMessage(text) {
    const chatContainer = document.querySelector('.chat-container');
    const messageDiv = document.createElement('div'); // Use div for message wrapper
    messageDiv.className = 'message agent';

    const bubbleDiv = document.createElement('div');
    bubbleDiv.className = 'message-bubble';
    bubbleDiv.textContent = text;
    bubbleDiv.setAttribute('role', 'button'); // Add role for accessibility
    bubbleDiv.setAttribute('aria-label', `Agent message: ${text}. Tap to replay audio, swipe right to replay.`); // Add ARIA label

    messageDiv.appendChild(bubbleDiv);
    chatContainer.appendChild(messageDiv);
    autoScrollChat();

    // Text-to-Speech
    if (speechSynthesis && text && !lowBandwidthMode) { // Disable TTS in low bandwidth mode
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.pitch = 1;
         // Optionally select a specific voice here if changed via settings
        // utterance.voice = selectedVoice;
        speechSynthesis.speak(utterance);

         // Add tap-to-replay functionality
         bubbleDiv.addEventListener('click', (e) => {
             // Prevent replaying if clicking on highlighted terms
             if (!e.target.classList.contains('business-term')) {
                 if (speechSynthesis) {
                    speechSynthesis.speak(new SpeechSynthesisUtterance(text));
                     addSystemMessage("Replaying agent message...");
                 } else {
                      addSystemMessage("Text-to-speech not available for replay.");
                 }
             }
         });

         // Add swipe-to-replay functionality (simplified)
         // This needs a more robust touch/pointer event handler
         bubbleDiv.addEventListener('swiperight', () => { // This event listener assumes a custom swipe event
             speechSynthesis.speak(new SpeechSynthesisUtterance(text));
              addSystemMessage("Replaying agent message via swipe...");
         });

         // Add long-press-to-share functionality (simplified)
         let pressTimer;
         bubbleDiv.addEventListener('touchstart', (e) => {
             pressTimer = setTimeout(() => {
                 addSystemMessage("Share functionality not fully implemented yet.");
                 // Implement sharing logic (e.g., using Web Share API)
             }, 500); // 500ms for long press
         });
         bubbleDiv.addEventListener('touchend', () => clearTimeout(pressTimer));
         bubbleDiv.addEventListener('touchmove', () => clearTimeout(pressTimer));
    }
}

function addSystemMessage(text) {
    const chatContainer = document.querySelector('.chat-container');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message agent'; // System messages appear as agent messages

    const bubbleDiv = document.createElement('div');
    bubbleDiv.className = 'message-bubble system'; // Add a system class for styling
    bubbleDiv.textContent = `[System] ${text}`;
    bubbleDiv.style.fontStyle = 'italic';
    bubbleDiv.style.opacity = '0.8';
     bubbleDiv.setAttribute('aria-live', 'polite'); // Announce system messages for screen readers

    messageDiv.appendChild(bubbleDiv);
    chatContainer.appendChild(messageDiv);
    autoScrollChat();
}

// Process User Input (Keep existing implementation, integrate African context)
function processUserInput(input) {
    const lowerInput = input.toLowerCase();
    const chatContainer = document.querySelector('.chat-container');
     // Cultural and business context awareness
    const africanKeywords = ['agri-business', 'mobile money', 'off-grid energy', 'kenya', 'nigeria', 'south africa', 'ghana', 'ethiopia'];
    const relevantKeyword = africanKeywords.find(keyword => lowerInput.includes(keyword));


    // Business intelligence responses
    if (lowerInput.includes('analysis') || lowerInput.includes('data')) {
        setTimeout(() => {
            addAgentMessage(processBusinessTerms("I can help with data analysis and business intelligence. What specific metrics or data would you like me to examine?"));
        }, 1000);
    } else if (lowerInput.includes('screen') || lowerInput.includes('sharing')) {
        setTimeout(() => {
            addAgentMessage(processBusinessTerms("I'm analyzing your screen content in real-time. I can provide insights on documents, presentations, and data visualizations."));
        }, 1000);
    } else if (lowerInput.includes('report') || lowerInput.includes('summary')) {
        setTimeout(() => {
            addAgentMessage(processBusinessTerms("I can generate reports and summaries based on your screen content. Would you like me to create a summary of what I'm seeing?"));
        }, 1000);
    } else if (relevantKeyword) {
         setTimeout(() => {
              addAgentMessage(processBusinessTerms(`Acknowledged key term: "${relevantKeyword}". I can provide insights relevant to ${relevantKeyword} within the African business context.`));
         }, 1000);
    }
     // Check for specific commands
     else if (lowerInput.includes('open settings') || lowerInput === 'settings') {
         openSettings();
     }
    else {
        // General response
        setTimeout(() => {
            const responses = [
                "I understand. How can I assist you with your business intelligence needs?",
                "That's interesting. What would you like me to analyze or help you with?",
                "I'm here to help with voice-first business dialogue. What's your next question?",
                "Got it. I can help with data analysis, screen content review, or business insights."
            ];
                    const randomResponse = processBusinessTerms(responses[Math.floor(Math.random() * responses.length)]); // Process terms in general response
            addAgentMessage(randomResponse);
        }, 1000);
    }
}
}

// ADD low-bandwidth mode detection and handling
function setupBandwidthMonitoring() {
  const bandwidthIndicator = document.createElement('div');
  bandwidthIndicator.className = 'bandwidth-indicator';
  bandwidthIndicator.textContent = 'Low Bandwidth Mode';
  document.body.appendChild(bandwidthIndicator);

  // Simple network quality detection using NetInfo (experimental API)
  // Fallback to heuristic approach if NetInfo is not available
  if (navigator.connection && navigator.connection.effectiveType) {
      navigator.connection.addEventListener('change', updateBandwidthStatus);
      updateBandwidthStatus(); // Initial check
  } else {
      addSystemMessage("Network Information API not fully supported. Using heuristic bandwidth monitoring.");
      // Heuristic approach based on response times and data transfer
      // See previous implementation idea - integrating fetch interception or XHR monitoring
      // For this update, we'll keep it simple and rely on a simulated check
       setInterval(() => {
           // Simulate network conditions changing
           if (Math.random() < 0.05) { // 5% chance every 10 seconds
               if (lowBandwidthMode) {
                   disableLowBandwidthMode();
               } else {
                   enableLowBandwidthMode();
               }
           }
       }, 10000); // Check every 10 seconds
  }
}

function updateBandwidthStatus() {
    if (navigator.connection) {
        const effectiveType = navigator.connection.effectiveType; // e.g., '4g', '3g', '2g', 'slow-2g'
        console.log('Effective Network Type:', effectiveType);
        if (effectiveType.includes('2g') || effectiveType === 'slow-3g') { // Consider 'slow-3g' as low bandwidth
             enableLowBandwidthMode();
        } else {
             disableLowBandwidthMode();
        }
    }
}

function enableLowBandwidthMode() {
  lowBandwidthMode = true;
  document.querySelector('.bandwidth-indicator').style.display = 'block';


// Header Dropdown (Keep existing implementation, add accessibility)
function toggleDropdown() {
    const dropdown = document.getElementById('headerDropdown');
     const dropdownBtn = document.querySelector('.header-dropdown .dropdown-btn');
    if (!dropdown || !dropdownBtn) return;

    const isShown = dropdown.classList.contains('show');
    dropdown.classList.toggle('show');
     dropdownBtn.setAttribute('aria-expanded', !isShown);
}

function handleDropdownAction(section, action) {
    const dropdown = document.getElementById('headerDropdown');
     if (dropdown) dropdown.classList.remove('show');

    const actionMap = {
        'marketplace-templates': 'Opening pre-built agent templates...',
        'marketplace-custom': 'Accessing custom agent marketplace...',
        'marketplace-community': 'Loading community configurations...',
        'marketplace-premium': 'Viewing premium solutions...',
        'vendors-integrations': 'Showing integration partners...',
        'vendors-services': 'Loading service providers...',
        'vendors-api': 'Opening API marketplace...',
        'vendors-enterprise': 'Accessing enterprise solutions...',
        'connect-support': 'Opening support documentation...',
        'connect-community': 'Redirecting to community forums...',
        'connect-feedback': 'Opening feedback form...',
        'connect-contact': 'Loading contact information...'
    };

    const message = actionMap[`${section}-${action}`] || `Accessing ${section} - ${action}...`;
    addSystemMessage(message);
}

// Settings Management (Keep existing implementation, add accessibility and backdrop click)
function openSettings() {
    const modal = document.getElementById('settingsModal');
     if (!modal) return;
    modal.classList.add('show');
     modal.focus(); // Focus the modal for accessibility
     modal.setAttribute('aria-hidden', 'false');
     // Optional: Trap focus inside the modal
}

function closeSettings() {
    const modal = document.getElementById('settingsModal');
    if (!modal) return;
    modal.classList.remove('show');
     modal.setAttribute('aria-hidden', 'true');
     // Optional: Restore focus to the element that opened the modal
    // Save settings (Keep existing logic or enhance as needed)
    const agentName = document.getElementById('agentName')?.value;
    const introMessage = document.getElementById('introMessage')?.value;

    if (agentName) addSystemMessage(`Settings updated. Agent name: ${agentName}`);
}


// Add backdrop click listener for the modal
document.getElementById('settingsModal')?.addEventListener('click', function(e) {
    // Check if the click is directly on the overlay and not inside the modal content
    if (e.target === this) {
        closeSettings();
    }
});


// Disconnect (Keep existing implementation)
function disconnect() {
    addSystemMessage('Disconnecting from LOG_ON AI...');

    // Stop all active processes
    if (speechRecognition && isRecording) {
        speechRecognition.stop();
    }

    if (isScreenSharing) {
        stopScreenSharing();
    }

    // Stop TTS if speaking
    if (speechSynthesis && speechSynthesis.speaking) {
         speechSynthesis.cancel();
    }

    setTimeout(() => {
        alert('Disconnected from LOG_ON AI');
        // Potentially redirect or change UI state to disconnected
    }, 1000);
}

// Utility Functions
function autoScrollChat() {
    const chatContainer = document.querySelector('.chat-container');
    if (chatContainer) {
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }
}

// Keyboard Shortcuts (Keep existing implementation, ensure proper element targeting)
document.addEventListener('keydown', function(e) {
    // Check if any modal or dropdown is open - prevent shortcuts unless necessary
     const modalOpen = document.getElementById('settingsModal')?.classList.contains('show');
     const dropdownOpen = document.getElementById('headerDropdown')?.classList.contains('show');
     if (modalOpen || dropdownOpen) {
        // Allow Escape key to close
        if (e.key === 'Escape') {
             closeSettings();
             if (dropdownOpen) document.getElementById('headerDropdown').classList.remove('show');
             if (window.innerWidth <= 768 && mobilePanel.isExpanded) {
                 collapseMobilePanel();
             }
        }
        return; // Prevent other shortcuts while modal/dropdown is open
     }


    if (e.ctrlKey || e.metaKey) {
        switch(e.key) {
            case 'm':
                e.preventDefault();
                if (speechRecognition) {
                    if (isRecording) {
                        speechRecognition.stop();
                    } else {
                        speechRecognition.start();
                    }
                } else {
                     addSystemMessage('Speech recognition not available.');
                }
                break;
            case 's':
                e.preventDefault();
                const videoBtn = document.querySelector('.video-btn');
                 if (videoBtn) videoBtn.click();
                 else addSystemMessage('Video controls not available.');
                break;
            case ',':
                e.preventDefault();
                openSettings();
                break;
            case 'd':
                e.preventDefault();
                disconnect();
                break;
            case 'p':
                e.preventDefault();
                // Toggle mobile panel with Ctrl+P
                if (window.innerWidth <= 768) {
                    toggleMobilePanel();
                } else {
                     addSystemMessage('Panel toggle shortcut is for mobile view.');
                }
                break;
        }
    }

    // Escape to close modals and mobile panel
    if (e.key === 'Escape') {
        closeSettings();
        const dropdown = document.getElementById('headerDropdown');
        if (dropdown) dropdown.classList.remove('show');

        // Close mobile panel on escape
        if (window.innerWidth <= 768 && mobilePanel.isExpanded) {
            collapseMobilePanel();
        }
    }
});

// Click outside to close dropdown (Keep existing implementation)
document.addEventListener('click', function(e) {
    const dropdown = document.getElementById('headerDropdown');
    const dropdownBtn = document.querySelector('.header-dropdown .dropdown-btn');

    if (dropdown && dropdownBtn && !dropdown.contains(e.target) && !dropdownBtn.contains(e.target)) {
        dropdown.classList.remove('show');
         dropdownBtn.setAttribute('aria-expanded', 'false');
    }
});

// Auto-start speech recognition on load (with user permission)
setTimeout(() => {
    if (speechRecognition) {
        addSystemMessage('Voice recognition ready. Press Ctrl+M to start listening.');
    } else {
         addSystemMessage('Voice recognition initialization failed or not supported.');
    }
}, 2000);

// Simulate periodic agent activity (Keep existing implementation)
setInterval(() => {
    if (Math.random() < 0.1) { // 10% chance every 15 seconds
        const activities = [
            "Monitoring screen content for analysis opportunities...",
            "Voice recognition system active and ready.",
            "Business intelligence engine standby.",
            "Real-time data processing enabled."
        ];
        const activity = activities[Math.floor(Math.random() * activities.length)];
        addSystemMessage(activity);
    }
}, 15000);

// Performance monitoring (Keep existing implementation)
if ('performance' in window) {
    window.addEventListener('load', function() {
        setTimeout(function() {
            const perfData = performance.getEntriesByType('navigation')[0];
            if (perfData) {
                 const loadTime = perfData.loadEventEnd - perfData.loadEventStart;
                console.log(`LOG_ON AI loaded in ${loadTime}ms`);
            } else {
                console.log('Navigation timing data not available.');
            }

        }, 0);
    });
}

// Network status monitoring (Keep existing implementation)
window.addEventListener('online', () => addSystemMessage('Connection restored'));
window.addEventListener('offline', () => addSystemMessage('Connection lost. Some features may be limited.'));

// Responsive handling (Keep existing implementation, integrate setupResponsiveLayout)
window.addEventListener('resize', function() {
    setupResponsiveLayout(); // Re-run layout setup on resize
    // Adjust chat scroll
    autoScrollChat();
});

// Orientation change handling for mobile (Keep existing implementation)
window.addEventListener('orientationchange', function() {
    setTimeout(() => {
        autoScrollChat();
        // Collapse panel on orientation change for better UX
        if (window.innerWidth <= 768) {
            collapseMobilePanel();
        }
    }, 100);
});

// Add MutationObserver to the chat container for scroll auto-adjustment
const chatContainer = document.querySelector('.chat-container');
if (chatContainer) {
    const observer = new MutationObserver(autoScrollChat);
    const config = { childList: true };
    observer.observe(chatContainer, config);
}