// Toggle expandable sections with smooth animation
function toggleExpandable(sectionId) {
  const section = document.getElementById(sectionId);
  const arrow = document.getElementById(sectionId + "Arrow");

  if (section.style.maxHeight && section.style.maxHeight !== "0px") {
    section.style.maxHeight = "0px";
    section.style.paddingTop = "0";
    section.style.paddingBottom = "0";
    arrow.style.transform = "rotate(0deg)";
    section.classList.remove("active");
  } else {
    section.style.maxHeight = section.scrollHeight + "px";
    section.style.paddingTop = "20px";
    section.style.paddingBottom = "20px";
    arrow.style.transform = "rotate(90deg)";
    section.classList.add("active");
  }
}

// Handle day schedule checkboxes
document.querySelectorAll('input[name="workingDay"]').forEach((checkbox) => {
  checkbox.addEventListener("change", function () {
    const day = this.value;
    const startInput = document.getElementById(day + "Start");
    const endInput = document.getElementById(day + "End");

    if (this.checked) {
      startInput.disabled = false;
      endInput.disabled = false;
      startInput.style.opacity = "1";
      endInput.style.opacity = "1";
    } else {
      startInput.disabled = true;
      endInput.disabled = true;
      startInput.style.opacity = "0.5";
      endInput.style.opacity = "0.5";
    }
  });
});

// Get current location with enhanced UX
function getCurrentLocation() {
  if (navigator.geolocation) {
    const geoButton = event.target.closest(".geo-button");
    const originalHTML = geoButton.innerHTML;
    geoButton.disabled = true;
    geoButton.innerHTML = "<span>⏳</span> Getting location...";

    navigator.geolocation.getCurrentPosition(
      function (position) {
        const lat = position.coords.latitude.toFixed(6);
        const lng = position.coords.longitude.toFixed(6);

        document.getElementById("latitude").value = lat;
        document.getElementById("longitude").value = lng;

        // Reverse geocode to get address (optional - would need API)
        // For now, just show success message

        geoButton.innerHTML = "<span>✅</span> Location Set!";
        geoButton.style.background =
          "linear-gradient(135deg, #28a745 0%, #20c997 100%)";

        // Add visual feedback
        const latInput = document.getElementById("latitude");
        const lngInput = document.getElementById("longitude");
        latInput.style.borderColor = "#28a745";
        lngInput.style.borderColor = "#28a745";

        setTimeout(() => {
          geoButton.disabled = false;
          geoButton.innerHTML = originalHTML;
          geoButton.style.background = "";
        }, 2000);
      },
      function (error) {
        let errorMsg = "Unable to retrieve your location. ";
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMsg += "Permission denied.";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMsg += "Position unavailable.";
            break;
          case error.TIMEOUT:
            errorMsg += "Request timeout.";
            break;
        }
        alert(errorMsg + " Please enter manually.");

        geoButton.disabled = false;
        geoButton.innerHTML = originalHTML;
        geoButton.style.background =
          "linear-gradient(135deg, #dc3545 0%, #c82333 100%)";

        setTimeout(() => {
          geoButton.style.background = "";
        }, 2000);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  } else {
    alert("Geolocation is not supported by your browser.");
  }
}

// Enhanced form submission with validation
function handleSubmit() {
  const button = document.getElementById("saveButton");
  const buttonText = document.getElementById("saveButtonText");

  // Basic validation
  const firstName = document.getElementById("firstName").value.trim();
  const lastName = document.getElementById("lastName").value.trim();
  const specialization = Array.from(
    document.querySelectorAll('input[name="specialization"]:checked')
  ).map((cb) => cb.value);

  if (!firstName || !lastName) {
    alert("Please fill in your first and last name.");
    return;
  }

  if (specialization.length === 0) {
    alert("Please select at least one specialization.");
    return;
  }

  button.disabled = true;
  button.classList.add("save-button-disabled");
  buttonText.textContent = "Updating...";

  // Collect form data
  const formData = {
    firstName: firstName,
    lastName: lastName,
    phoneNumber: document.getElementById("phoneNumber").value,
    experience: parseInt(document.getElementById("experience").value) || 0,
    specialization: specialization,
    bio: document.getElementById("bio").value,
    location: {
      address: document.getElementById("address").value,
      latitude: parseFloat(document.getElementById("latitude").value) || null,
      longitude: parseFloat(document.getElementById("longitude").value) || null,
      serviceRadius:
        parseInt(document.getElementById("serviceRadius").value) || 25,
    },
    pricing: {
      hourlyRate: parseFloat(document.getElementById("hourlyRate").value) || 0,
      minimumCharge:
        parseFloat(document.getElementById("minimumCharge").value) || 0,
      travelFee: parseFloat(document.getElementById("travelFee").value) || 0,
      acceptsInsurance: document.getElementById("acceptsInsurance").checked,
    },
    businessInfo: {
      businessName: document.getElementById("businessName").value,
      businessLicense: document.getElementById("businessLicense").value,
      insuranceProvider: document.getElementById("insuranceProvider").value,
      insurancePolicyNumber: document.getElementById("insurancePolicyNumber")
        .value,
      insuranceExpiry: document.getElementById("insuranceExpiry").value,
    },
    availability: {
      isAvailable: document.getElementById("isAvailable").checked,
      workingHours: {},
    },
  };

  // Collect working hours
  [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
  ].forEach((day) => {
    const checkbox = document.querySelector(
      `input[name="workingDay"][value="${day}"]`
    );
    if (checkbox && checkbox.checked) {
      formData.availability.workingHours[day] = {
        start: document.getElementById(day + "Start").value,
        end: document.getElementById(day + "End").value,
        isWorking: true,
      };
    }
  });

  console.log("Form Data:", formData);

  // Simulate API call with visual feedback
  setTimeout(() => {
    // Success animation
    button.style.background =
      "linear-gradient(135deg, #28a745 0%, #20c997 100%)";
    buttonText.textContent = "✓ Profile Updated!";

    setTimeout(() => {
      alert("Profile updated successfully!");
      button.disabled = false;
      button.classList.remove("save-button-disabled");
      buttonText.textContent = "Update Profile";
      button.style.background = "";
    }, 1500);
  }, 1000);
}

// Add input focus animations
document.addEventListener("DOMContentLoaded", function () {
  const inputs = document.querySelectorAll(".input, .text-area");
  inputs.forEach((input) => {
    input.addEventListener("focus", function () {
      this.parentElement.style.transform = "scale(1.01)";
    });
    input.addEventListener("blur", function () {
      this.parentElement.style.transform = "scale(1)";
    });
  });

  // Add ripple effect to buttons
  const buttons = document.querySelectorAll(
    ".save-button, .geo-button, .back-button"
  );
  buttons.forEach((button) => {
    button.addEventListener("click", function (e) {
      const ripple = document.createElement("span");
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;

      ripple.style.width = ripple.style.height = size + "px";
      ripple.style.left = x + "px";
      ripple.style.top = y + "px";
      ripple.classList.add("ripple");

      this.appendChild(ripple);

      setTimeout(() => {
        ripple.remove();
      }, 600);
    });
  });
});
