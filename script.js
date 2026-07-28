document.addEventListener('DOMContentLoaded', () => {
    // Mobile Menu Toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navLinks = document.getElementById('nav-links');
    const mobileMenuIcon = mobileMenuBtn.querySelector('i');

    mobileMenuBtn.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        
        // Toggle icon between list and x
        if (navLinks.classList.contains('active')) {
            mobileMenuIcon.classList.remove('ph-list');
            mobileMenuIcon.classList.add('ph-x');
        } else {
            mobileMenuIcon.classList.remove('ph-x');
            mobileMenuIcon.classList.add('ph-list');
        }
    });

    // Close mobile menu when a link is clicked
    const navItems = navLinks.querySelectorAll('.nav-link');
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navLinks.classList.remove('active');
            mobileMenuIcon.classList.remove('ph-x');
            mobileMenuIcon.classList.add('ph-list');
        });
    });

    // Navbar Shadow on Scroll
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 10) {
            navbar.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)';
        }
    });

    // Simple Active Link Highlighting
    const sections = document.querySelectorAll('section');
    window.addEventListener('scroll', () => {
        let current = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (pageYOffset >= (sectionTop - 250)) {
                current = section.getAttribute('id');
            }
        });
        
        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('href').includes(current) && current !== '') {
                item.classList.add('active');
            }
        });
    });

    // Modal Logic
    const modal = document.getElementById('quote-modal');
    const closeBtn = document.getElementById('modal-close-btn');
    const openBtns = document.querySelectorAll('a[href="#quote"]');
    
    // Open modal
    openBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            modal.classList.add('active');
            document.body.style.overflow = 'hidden'; // Prevent background scrolling
        });
    });

    // Close modal
    const closeModal = () => {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    };

    closeBtn.addEventListener('click', closeModal);
    
    // Close on click outside
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    // Escape key to close
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });

    // Conditional Pickup Address logic
    const deliveryRadios = document.querySelectorAll('input[name="deliveryMethod"]');
    const pickupAddressGroup = document.getElementById('pickup-address-group');
    const pickupAddressInput = document.getElementById('pickupAddress');

    deliveryRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.value === 'pickup') {
                pickupAddressGroup.style.display = 'block';
                pickupAddressInput.required = true;
            } else {
                pickupAddressGroup.style.display = 'none';
                pickupAddressInput.required = false;
            }
        });
    });

    // Form submission
    const quoteForm = document.getElementById('quote-form');
    quoteForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = quoteForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Sending...';
        submitBtn.disabled = true;

        const payload = {
            name: document.getElementById('fullName').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            company: document.getElementById('company').value,
            material: document.getElementById('materialCategory').value,
            weight: document.getElementById('estimatedWeight').value,
            details: document.getElementById('condition').value
        };

        try {
            const res = await fetch('http://localhost:5000/api/quote', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                alert('Thank you! Your quote request has been submitted.');
                closeModal();
                quoteForm.reset();
                pickupAddressGroup.style.display = 'none';
                pickupAddressInput.required = false;
            } else {
                alert('Failed to submit quote. Please try again.');
            }
        } catch (err) {
            console.error(err);
            alert('Error connecting to backend. Is the Flask server running?');
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });

    // ==========================================
    // Schedule Pickup Wizard Logic
    // ==========================================
    const pickupModal = document.getElementById('pickup-modal');
    const pickupCloseBtn = document.getElementById('pickup-close-btn');
    const pickupOpenBtns = document.querySelectorAll('a[href="#pickup"], a.btn-primary[href="#pickup"]'); // Adjust selector as needed
    
    // Open pickup modal
    pickupOpenBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            pickupModal.classList.add('active');
            document.body.style.overflow = 'hidden';
            goToStep(1); // Always start at step 1
        });
    });

    // Close pickup modal
    const closePickupModal = () => {
        pickupModal.classList.remove('active');
        document.body.style.overflow = '';
    };

    pickupCloseBtn.addEventListener('click', closePickupModal);
    
    pickupModal.addEventListener('click', (e) => {
        if (e.target === pickupModal) closePickupModal();
    });

    // Wizard Steps Logic
    let currentStep = 1;
    const totalSteps = 3;
    const panels = document.querySelectorAll('.wizard-panel');
    const progressSteps = document.querySelectorAll('.progress-step');

    const goToStep = (stepNumber) => {
        if (stepNumber < 1 || stepNumber > totalSteps) return;

        // Update Panels
        panels.forEach(panel => panel.classList.remove('active'));
        document.getElementById(`step-${stepNumber}`).classList.add('active');

        // Update Progress Bar
        progressSteps.forEach(step => {
            if (parseInt(step.getAttribute('data-step')) <= stepNumber) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });

        // Update Summary if going to step 3
        if (stepNumber === 3) {
            updateSummary();
        }

        currentStep = stepNumber;
    };

    const updateSummary = () => {
        const locationInput = document.getElementById('pickupLocation').value;
        const nameInput = document.getElementById('pickupName').value;
        const phoneInput = document.getElementById('pickupPhone').value;
        const materialInput = document.getElementById('primaryMaterial').value;
        
        const volumeRadio = document.querySelector('input[name="volume"]:checked');
        const volumeVal = volumeRadio ? volumeRadio.value : 'Not specified';

        document.getElementById('sum-location').textContent = locationInput || 'Not provided';
        document.getElementById('sum-material').textContent = materialInput || 'Not specified';
        document.getElementById('sum-volume').textContent = volumeVal;
        document.getElementById('sum-contact').textContent = `${nameInput || 'No name'} (${phoneInput || 'No phone'})`;
    };

    // Next/Prev Buttons
    const nextBtns = document.querySelectorAll('#pickup-form .btn-next');
    const prevBtns = document.querySelectorAll('#pickup-form .btn-prev');

    nextBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Very basic validation check for required fields before moving next (optional, but good practice)
            const currentPanel = document.getElementById(`step-${currentStep}`);
            const requiredFields = currentPanel.querySelectorAll('[required]');
            let allValid = true;
            requiredFields.forEach(field => {
                if (!field.value && field.type !== 'radio') {
                    allValid = false;
                    field.style.borderColor = 'red';
                } else if (field.type === 'radio') {
                    const radios = currentPanel.querySelectorAll(`input[name="${field.name}"]`);
                    let radioChecked = false;
                    radios.forEach(r => { if(r.checked) radioChecked = true; });
                    if(!radioChecked) allValid = false;
                } else {
                    field.style.borderColor = '';
                }
            });

            if (allValid) {
                goToStep(currentStep + 1);
            } else {
                alert('Please fill out all required fields.');
            }
        });
    });

    prevBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            goToStep(currentStep - 1);
        });
    });

    // Form Submission
    const pickupForm = document.getElementById('pickup-form');
    pickupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = pickupForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Scheduling...';
        submitBtn.disabled = true;

        const equipment = [];
        if (document.getElementById('needContainer')?.checked) equipment.push("Roll-off Container");
        if (document.getElementById('hasForklift')?.checked) equipment.push("Forklift on site");

        const payload = {
            name: document.getElementById('pickupName')?.value || 'N/A',
            phone: document.getElementById('pickupPhone')?.value || 'N/A',
            email: document.getElementById('pickupEmail')?.value || '',
            address: document.getElementById('pickupLocation')?.value || 'N/A',
            propertyType: document.getElementById('propertyType')?.value || '',
            materials: document.getElementById('primaryMaterial')?.value || 'N/A',
            equipment: equipment,
            date: document.getElementById('preferredDate')?.value || new Date().toISOString().split('T')[0],
            time: document.getElementById('preferredTime')?.value || '',
            instructions: document.getElementById('accessNotes')?.value || ''
        };

        try {
            const res = await fetch('http://localhost:5000/api/pickup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                alert('Thank you! Your pickup request has been scheduled.');
                closePickupModal();
                pickupForm.reset();
                goToStep(1);
            } else {
                alert('Failed to schedule pickup. Please try again.');
            }
        } catch (err) {
            console.error(err);
            alert('Error connecting to backend. Is the Flask server running?');
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });

    // ==========================================
    // Residential Drop-Off Modal Logic
    // ==========================================
    const residentialModal = document.getElementById('residential-modal');
    const residentialCloseBtn = document.getElementById('residential-close-btn');
    const residentialTrigger = document.getElementById('residential-trigger');
    
    // Open residential modal
    if(residentialTrigger) {
        residentialTrigger.addEventListener('click', (e) => {
            e.preventDefault();
            residentialModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }

    // Close residential modal
    const closeResidentialModal = () => {
        residentialModal.classList.remove('active');
        document.body.style.overflow = '';
    };

    if(residentialCloseBtn) {
        residentialCloseBtn.addEventListener('click', closeResidentialModal);
    }
    
    if(residentialModal) {
        residentialModal.addEventListener('click', (e) => {
            if (e.target === residentialModal) closeResidentialModal();
        });
    }
    
    // Buttons inside residential modal closing the modal
    const resRatesBtn = document.getElementById('res-rates-btn');
    if(resRatesBtn) {
        resRatesBtn.addEventListener('click', () => {
            closeResidentialModal();
        });
    }

    // ==========================================
    // Commercial Accounts Modal Logic
    // ==========================================
    const commercialModal = document.getElementById('commercial-modal');
    const commercialCloseBtn = document.getElementById('commercial-close-btn');
    const commercialTrigger = document.getElementById('commercial-trigger');
    
    // Open commercial modal
    if(commercialTrigger) {
        commercialTrigger.addEventListener('click', (e) => {
            e.preventDefault();
            commercialModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }

    // Close commercial modal
    const closeCommercialModal = () => {
        commercialModal.classList.remove('active');
        document.body.style.overflow = '';
    };

    if(commercialCloseBtn) {
        commercialCloseBtn.addEventListener('click', closeCommercialModal);
    }
    
    if(commercialModal) {
        commercialModal.addEventListener('click', (e) => {
            if (e.target === commercialModal) closeCommercialModal();
        });
    }
    
    // Buttons inside commercial modal closing the modal
    const commQuoteBtn = document.getElementById('comm-quote-btn');
    if(commQuoteBtn) {
        commQuoteBtn.addEventListener('click', (e) => {
            e.preventDefault();
            closeCommercialModal();
            // Open quote modal seamlessly
            const quoteModalElement = document.getElementById('quote-modal');
            if(quoteModalElement) {
                quoteModalElement.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    }

    // ==========================================
    // Roll-Off Container Modal Logic
    // ==========================================
    const rolloffModal = document.getElementById('rolloff-modal');
    const rolloffCloseBtn = document.getElementById('rolloff-close-btn');
    const rolloffTrigger = document.getElementById('rolloff-trigger');
    
    // Open rolloff modal
    if(rolloffTrigger) {
        rolloffTrigger.addEventListener('click', (e) => {
            e.preventDefault();
            rolloffModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }

    // Close rolloff modal
    const closeRolloffModal = () => {
        rolloffModal.classList.remove('active');
        document.body.style.overflow = '';
    };

    if(rolloffCloseBtn) {
        rolloffCloseBtn.addEventListener('click', closeRolloffModal);
    }
    
    if(rolloffModal) {
        rolloffModal.addEventListener('click', (e) => {
            if (e.target === rolloffModal) closeRolloffModal();
        });
    }
    
    // Buttons inside rolloff modal closing the modal
    const rolloffScheduleBtn = document.getElementById('rolloff-schedule-btn');
    if(rolloffScheduleBtn) {
        rolloffScheduleBtn.addEventListener('click', (e) => {
            e.preventDefault();
            closeRolloffModal();
            // Open pickup modal seamlessly
            const pickupModalElement = document.getElementById('pickup-modal');
            if(pickupModalElement) {
                pickupModalElement.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    }

    // ==========================================
    // Vehicle Recycling Modal Logic
    // ==========================================
    const vehicleModal = document.getElementById('vehicle-modal');
    const vehicleCloseBtn = document.getElementById('vehicle-close-btn');
    const vehicleTrigger = document.getElementById('vehicle-trigger');
    
    // Open vehicle modal
    if(vehicleTrigger) {
        vehicleTrigger.addEventListener('click', (e) => {
            e.preventDefault();
            vehicleModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }

    // Close vehicle modal
    const closeVehicleModal = () => {
        vehicleModal.classList.remove('active');
        document.body.style.overflow = '';
    };

    if(vehicleCloseBtn) {
        vehicleCloseBtn.addEventListener('click', closeVehicleModal);
    }
    
    if(vehicleModal) {
        vehicleModal.addEventListener('click', (e) => {
            if (e.target === vehicleModal) closeVehicleModal();
        });
    }
    
    // Buttons inside vehicle modal closing the modal
    const vehicleQuoteBtn = document.getElementById('vehicle-quote-btn');
    if(vehicleQuoteBtn) {
        vehicleQuoteBtn.addEventListener('click', (e) => {
            e.preventDefault();
            closeVehicleModal();
            // Open quote modal seamlessly
            const quoteModalElement = document.getElementById('quote-modal');
            if(quoteModalElement) {
                quoteModalElement.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    }

    // ==========================================
    // FAQ Accordion Logic
    // ==========================================
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        if (question) {
            question.addEventListener('click', () => {
                const isActive = item.classList.contains('active');
                
                // Close all items
                faqItems.forEach(faq => {
                    faq.classList.remove('active');
                    const icon = faq.querySelector('.faq-icon i');
                    if(icon) {
                        icon.classList.remove('ph-minus');
                        icon.classList.add('ph-plus');
                    }
                });
                
                // If the clicked item was NOT active, open it
                if (!isActive) {
                    item.classList.add('active');
                    const icon = item.querySelector('.faq-icon i');
                    if(icon) {
                        icon.classList.remove('ph-plus');
                        icon.classList.add('ph-minus');
                    }
                }
            });
        }
    });

    // ==========================================
    // Contact Form Logic (Backend Integration)
    // ==========================================
    const contactForm = document.querySelector('.page-contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = contactForm.querySelector('button[type="submit"]');
            const originalText = btn.textContent;
            btn.textContent = "Sending...";
            btn.disabled = true;
            
            const payload = {
                name: document.getElementById('contact-name').value,
                phone: document.getElementById('contact-phone').value,
                email: document.getElementById('contact-email').value,
                message: document.getElementById('contact-msg').value
            };
            
            try {
                const response = await fetch('http://localhost:5000/api/contact', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                
                if (response.ok) {
                    alert("Message sent successfully!");
                    contactForm.reset();
                } else {
                    alert("Failed to send message. Please try again.");
                }
            } catch (err) {
                console.error(err);
                alert("Error connecting to the server. Is the Flask backend running?");
            } finally {
                btn.textContent = originalText;
                btn.disabled = false;
            }
        });
    }
});
