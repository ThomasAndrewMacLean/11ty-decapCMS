// Enhanced version with environment variable support
// Custom Address Widget with Google Maps Geocoding
const AddressControl = createClass({
  getInitialState() {
    return {
      street: this.props.value?.street || "",
      number: this.props.value?.number || "",
      zip: this.props.value?.zip || "",
      city: this.props.value?.city || "",
      country: this.props.value?.country || "",
      longitude: this.props.value?.longitude || null,
      latitude: this.props.value?.latitude || null,
      isGeocoding: false,
      geocodeError: null,
    };
  },

  componentDidMount() {
    this.loadGoogleMapsAPI();
  },

  loadGoogleMapsAPI() {
    if (window.google && window.google.maps) {
      this.initializeGeocoder();
      return;
    }

    // Get API key - replace 'YOUR_GOOGLE_MAPS_API_KEY' with your actual API key
    const API_KEY = process.env.GOOGLE_API_KEY || "YOUR_GOOGLE_MAPS_API_KEY";

    if (API_KEY === "YOUR_GOOGLE_MAPS_API_KEY") {
      this.setState({
        geocodeError:
          "Google Maps API key not configured. Replace YOUR_GOOGLE_MAPS_API_KEY in address-widget.js with your actual API key.",
      });
      return;
    }

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${API_KEY}&libraries=geometry`;
    script.onload = () => this.initializeGeocoder();
    script.onerror = () => {
      console.error("Failed to load Google Maps API");
      this.setState({
        geocodeError:
          "Failed to load Google Maps API. Please check your API key and network connection.",
      });
    };
    document.head.appendChild(script);
  },

  initializeGeocoder() {
    if (window.google && window.google.maps) {
      this.geocoder = new window.google.maps.Geocoder();
      // Clear any previous API key errors
      if (
        this.state.geocodeError &&
        this.state.geocodeError.includes("API key not configured")
      ) {
        this.setState({ geocodeError: null });
      }
    }
  },

  handleInputChange(field, value) {
    this.setState({ [field]: value }, () => {
      this.updateValue();
      // Clear coordinates when address changes
      if (["street", "number", "zip", "city", "country"].includes(field)) {
        this.setState({ longitude: null, latitude: null }, this.updateValue);
      }
    });
  },

  updateValue() {
    const { street, number, zip, city, country, longitude, latitude } =
      this.state;
    const value = {
      street,
      number,
      zip,
      city,
      country,
      longitude,
      latitude,
    };
    this.props.onChange(value);
  },

  getFullAddress() {
    const { street, number, zip, city, country } = this.state;
    const parts = [];

    if (street && number) parts.push(`${street} ${number}`);
    else if (street) parts.push(street);

    if (zip && city) parts.push(`${zip} ${city}`);
    else if (city) parts.push(city);

    if (country) parts.push(country);

    return parts.join(", ");
  },

  geocodeAddress() {
    if (!this.geocoder) {
      this.setState({
        geocodeError:
          "Google Maps API not available. Please check your API key configuration.",
      });
      return;
    }

    const address = this.getFullAddress();
    if (!address.trim()) {
      this.setState({ geocodeError: "Please enter an address first" });
      return;
    }

    this.setState({ isGeocoding: true, geocodeError: null });

    this.geocoder.geocode({ address }, (results, status) => {
      this.setState({ isGeocoding: false });

      if (status === "OK" && results[0]) {
        const location = results[0].geometry.location;
        this.setState(
          {
            latitude: location.lat(),
            longitude: location.lng(),
            geocodeError: null,
          },
          this.updateValue
        );
      } else {
        let errorMessage = "Geocoding failed. Please check the address.";
        switch (status) {
          case "ZERO_RESULTS":
            errorMessage =
              "No results found for this address. Please check the spelling.";
            break;
          case "OVER_QUERY_LIMIT":
            errorMessage = "Geocoding quota exceeded. Please try again later.";
            break;
          case "REQUEST_DENIED":
            errorMessage =
              "Geocoding request denied. Please check your API key permissions.";
            break;
          case "INVALID_REQUEST":
            errorMessage =
              "Invalid geocoding request. Please check the address format.";
            break;
        }
        this.setState({ geocodeError: errorMessage });
      }
    });
  },

  render() {
    const {
      street,
      number,
      zip,
      city,
      country,
      longitude,
      latitude,
      isGeocoding,
      geocodeError,
    } = this.state;

    return h(
      "div",
      { className: "address-widget" },
      h(
        "style",
        null,
        `
        .address-widget {
          border: 1px solid #ddd;
          border-radius: 6px;
          padding: 16px;
          background: #f9f9f9;
        }
        .address-widget h4 {
          margin: 0 0 12px 0;
          color: #333;
          font-size: 14px;
          font-weight: 600;
        }
        .address-row {
          display: flex;
          gap: 8px;
          margin-bottom: 8px;
        }
        .address-row.single {
          flex-direction: column;
        }
        .address-field {
          flex: 1;
          min-width: 0;
        }
        .address-field.narrow {
          flex: 0 0 80px;
        }
        .address-field label {
          display: block;
          font-size: 12px;
          font-weight: 500;
          color: #555;
          margin-bottom: 4px;
        }
        .address-field input {
          width: 100%;
          padding: 8px;
          border: 1px solid #ccc;
          border-radius: 4px;
          font-size: 14px;
          box-sizing: border-box;
        }
        .address-field input:focus {
          outline: none;
          border-color: #007acc;
          box-shadow: 0 0 0 2px rgba(0, 122, 204, 0.2);
        }
        .geocode-section {
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px solid #ddd;
        }
        .geocode-button {
          background: #007acc;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 4px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 500;
        }
        .geocode-button:hover:not(:disabled) {
          background: #005fa3;
        }
        .geocode-button:disabled {
          background: #ccc;
          cursor: not-allowed;
        }
        .coordinates {
          display: flex;
          gap: 8px;
          margin-top: 8px;
        }
        .coordinate-field {
          flex: 1;
        }
        .coordinate-field label {
          display: block;
          font-size: 12px;
          color: #666;
          margin-bottom: 4px;
        }
        .coordinate-field input {
          width: 100%;
          padding: 6px 8px;
          border: 1px solid #ddd;
          border-radius: 4px;
          background: #f5f5f5;
          font-size: 13px;
          box-sizing: border-box;
        }
        .error-message {
          color: #d73a49;
          font-size: 12px;
          margin-top: 4px;
          padding: 8px;
          background: #fff5f5;
          border: 1px solid #fecaca;
          border-radius: 4px;
        }
        .success-message {
          color: #28a745;
          font-size: 12px;
          margin-top: 4px;
          padding: 8px;
          background: #f0fff4;
          border: 1px solid #c6f6d5;
          border-radius: 4px;
        }
        .setup-notice {
          background: #fff3cd;
          border: 1px solid #ffeaa7;
          color: #856404;
          padding: 8px;
          border-radius: 4px;
          font-size: 12px;
          margin-bottom: 12px;
        }
      `
      ),

      h("h4", null, "📍 Address Information"),

      geocodeError &&
        geocodeError.includes("API key not configured") &&
        h(
          "div",
          { className: "setup-notice" },
          "⚠️ Google Maps API not configured. Manual coordinate entry available below."
        ),

      // Street and Number row
      h(
        "div",
        { className: "address-row" },
        h(
          "div",
          { className: "address-field" },
          h("label", null, "Street"),
          h("input", {
            type: "text",
            value: street,
            onChange: (e) => this.handleInputChange("street", e.target.value),
            placeholder: "Street name",
          })
        ),
        h(
          "div",
          { className: "address-field narrow" },
          h("label", null, "Number"),
          h("input", {
            type: "text",
            value: number,
            onChange: (e) => this.handleInputChange("number", e.target.value),
            placeholder: "123",
          })
        )
      ),

      // ZIP and City row
      h(
        "div",
        { className: "address-row" },
        h(
          "div",
          { className: "address-field narrow" },
          h("label", null, "ZIP Code"),
          h("input", {
            type: "text",
            value: zip,
            onChange: (e) => this.handleInputChange("zip", e.target.value),
            placeholder: "1000",
          })
        ),
        h(
          "div",
          { className: "address-field" },
          h("label", null, "City"),
          h("input", {
            type: "text",
            value: city,
            onChange: (e) => this.handleInputChange("city", e.target.value),
            placeholder: "City name",
          })
        )
      ),

      // Country row
      h(
        "div",
        { className: "address-row single" },
        h(
          "div",
          { className: "address-field" },
          h("label", null, "Country"),
          h("input", {
            type: "text",
            value: country,
            onChange: (e) => this.handleInputChange("country", e.target.value),
            placeholder: "Country name",
          })
        )
      ),

      // Geocoding section
      h(
        "div",
        { className: "geocode-section" },
        h(
          "button",
          {
            type: "button",
            className: "geocode-button",
            onClick: this.geocodeAddress,
            disabled:
              isGeocoding ||
              (geocodeError && geocodeError.includes("API key not configured")),
          },
          isGeocoding ? "🔄 Getting coordinates..." : "🗺️ Get Coordinates"
        ),

        geocodeError &&
          !geocodeError.includes("API key not configured") &&
          h("div", { className: "error-message" }, geocodeError),

        longitude !== null &&
          latitude !== null &&
          h(
            "div",
            { className: "success-message" },
            "✅ Coordinates found and saved!"
          ),

        h(
          "div",
          { className: "coordinates" },
          h(
            "div",
            { className: "coordinate-field" },
            h("label", null, "Latitude"),
            h("input", {
              type: "number",
              step: "any",
              value: latitude || "",
              onChange: (e) =>
                this.handleInputChange(
                  "latitude",
                  parseFloat(e.target.value) || null
                ),
              placeholder: "50.8503",
            })
          ),
          h(
            "div",
            { className: "coordinate-field" },
            h("label", null, "Longitude"),
            h("input", {
              type: "number",
              step: "any",
              value: longitude || "",
              onChange: (e) =>
                this.handleInputChange(
                  "longitude",
                  parseFloat(e.target.value) || null
                ),
              placeholder: "4.3517",
            })
          )
        )
      )
    );
  },
});

const AddressPreview = createClass({
  render() {
    const { value } = this.props;
    if (!value)
      return h(
        "div",
        { className: "address-preview-empty" },
        "No address specified"
      );

    const { street, number, zip, city, country, latitude, longitude } = value;
    const addressParts = [];

    if (street && number) addressParts.push(`${street} ${number}`);
    else if (street) addressParts.push(street);

    if (zip && city) addressParts.push(`${zip} ${city}`);
    else if (city) addressParts.push(city);

    if (country) addressParts.push(country);

    return h(
      "div",
      {
        className: "address-preview",
        style: {
          padding: "12px",
          background: "#f8f9fa",
          borderRadius: "6px",
          border: "1px solid #e9ecef",
        },
      },
      h(
        "div",
        {
          style: {
            fontWeight: "500",
            marginBottom: addressParts.length > 0 ? "4px" : "0",
          },
        },
        addressParts.join(", ") || "Address incomplete"
      ),
      latitude &&
        longitude &&
        h(
          "div",
          {
            style: {
              color: "#6c757d",
              fontSize: "13px",
              fontFamily: "monospace",
            },
          },
          `📍 ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
        )
    );
  },
});

// Register the custom widget
CMS.registerWidget("address", AddressControl, AddressPreview);
