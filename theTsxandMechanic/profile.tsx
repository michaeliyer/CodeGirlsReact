import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Switch,
  Image,
  ActivityIndicator,
  Animated,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
// Removed expo-router dependency for web compatibility
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import * as Location from "expo-location";
import { useAuth } from "../contexts/AuthContext";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

// Zod schema for form validation
const profileFormSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .regex(
      /^[a-zA-Z0-9_]+$/,
      "Username can only contain letters, numbers, and underscores"
    ),
  bio: z.string().max(500, "Bio must not exceed 500 characters").optional(),
  phoneNumber: z.string().optional(),
  experience: z.number().min(0).max(50).optional(),
  specialization: z
    .array(z.string())
    .min(1, "Please select at least one specialization"),
  location: z
    .object({
      address: z.string().optional(),
      latitude: z.number().min(-90).max(90).optional(),
      longitude: z.number().min(-180).max(180).optional(),
      serviceRadius: z.number().min(0).default(25),
    })
    .optional(),
  pricing: z.object({
    hourlyRate: z.number().min(0, "Hourly rate must be at least 0").default(0),
    minimumCharge: z
      .number()
      .min(0, "Minimum charge must be at least 0")
      .default(0),
    travelFee: z.number().min(0, "Travel fee must be at least 0").default(0),
    acceptsInsurance: z.boolean().default(false),
  }),
  businessInfo: z
    .object({
      businessName: z.string().optional(),
      businessLicense: z.string().optional(),
      insuranceProvider: z.string().optional(),
      insurancePolicyNumber: z.string().optional(),
      insuranceExpiry: z.string().optional(),
    })
    .optional(),
  availability: z
    .object({
      isAvailable: z.boolean().default(true),
      workingHours: z.record(
        z.object({
          start: z.string().optional(),
          end: z.string().optional(),
          isWorking: z.boolean().default(false),
        })
      ),
    })
    .optional(),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;
const API_BASE_URL = "http://localhost:5001/api";

interface UploadedFile {
  uri: string;
  name: string;
  type: string;
  size?: number;
}

export default function MechanicProfile({ onBack }: { onBack?: () => void }) {
  const { user, token } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [uploadedDocuments, setUploadedDocuments] = useState<UploadedFile[]>([]);
  const [expandedSections, setExpandedSections] = useState<{
    [key: string]: boolean;
  }>({});
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  
  useEffect(() => {
    // Fade in animation on mount
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      username: user?.username || "",
      email: user?.email || "",
      bio: "",
      phoneNumber: "",
      experience: 0,
      specialization: [],
      location: {
        address: "",
        latitude: undefined,
        longitude: undefined,
        serviceRadius: 25,
      },
      pricing: {
        hourlyRate: 0,
        minimumCharge: 0,
        travelFee: 0,
        acceptsInsurance: false,
      },
      businessInfo: {
        businessName: "",
        businessLicense: "",
        insuranceProvider: "",
        insurancePolicyNumber: "",
        insuranceExpiry: "",
      },
      availability: {
        isAvailable: true,
        workingHours: {
          monday: { start: "09:00", end: "17:00", isWorking: true },
          tuesday: { start: "09:00", end: "17:00", isWorking: true },
          wednesday: { start: "09:00", end: "17:00", isWorking: true },
          thursday: { start: "09:00", end: "17:00", isWorking: true },
          friday: { start: "09:00", end: "17:00", isWorking: true },
          saturday: { start: "09:00", end: "17:00", isWorking: false },
          sunday: { start: "09:00", end: "17:00", isWorking: false },
        },
      },
    },
  });

  const isEditMode = !!user;

  useEffect(() => {
    async function requestPermissions() {
      const { status: cameraStatus } =
        await ImagePicker.requestCameraPermissionsAsync();
      const { status: mediaStatus } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      const { status: locationStatus } =
        await Location.requestForegroundPermissionsAsync();

      if (
        cameraStatus !== "granted" ||
        mediaStatus !== "granted" ||
        locationStatus !== "granted"
      ) {
        Alert.alert(
          "Permissions Required",
          "Please grant camera, media, and location permissions to use all features."
        );
      }
    }
    requestPermissions();
  }, []);

  useEffect(() => {
    async function fetchProfile() {
      if (!user?._id || !token) {
        setProfileLoading(false);
        return;
      }
      setProfileLoading(true);
      try {
        const res = await fetch(`${API_BASE_URL}/list/mechanics/${user._id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        if (res.ok) {
          const data = await res.json();
          Object.keys(profileFormSchema.shape).forEach((key) => {
            if (data[key] !== undefined) {
              setValue(key as keyof ProfileFormValues, data[key]);
            }
          });
          if (data.profileImage) {
            setProfileImage(data.profileImage);
          }
        }
      } catch (error: any) {
        // Silently handle connection errors when backend isn't running
        // This is expected during development
        if (error?.message?.includes('Failed to fetch') || error?.message?.includes('NetworkError')) {
          // Backend not available - this is okay, app will work in offline mode
          console.log('Backend API not available - app running in offline mode');
        } else {
          console.error("Error fetching profile:", error);
        }
      } finally {
        setProfileLoading(false);
      }
    }
    fetchProfile();
  }, [user?._id, token, setValue]);

  const formTitle = isEditMode
    ? "Edit Mechanic Profile"
    : "Create Mechanic Profile";
  const formSubtitle = isEditMode
    ? "Update your professional and business information."
    : "Fill out your details to create your mechanic profile.";
  const buttonText = isEditMode ? "Update Profile" : "Create Profile";

  const pickImage = async () => {
    Alert.alert(
      "Select Photo",
      "Choose an option",
      [
        {
          text: "Camera",
          onPress: async () => {
            const result = await ImagePicker.launchCameraAsync({
              mediaTypes: ImagePicker.MediaTypeOptions.Images,
              allowsEditing: true,
              aspect: [1, 1],
              quality: 0.8,
            });

            if (!result.canceled && result.assets[0]) {
              setProfileImage(result.assets[0].uri);
            }
          },
        },
        {
          text: "Photo Library",
          onPress: async () => {
            const result = await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ImagePicker.MediaTypeOptions.Images,
              allowsEditing: true,
              aspect: [1, 1],
              quality: 0.8,
            });

            if (!result.canceled && result.assets[0]) {
              setProfileImage(result.assets[0].uri);
            }
          },
        },
        { text: "Cancel", style: "cancel" },
      ],
      { cancelable: true }
    );
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*"],
        copyToCacheDirectory: true,
        multiple: true,
      });

      if (!result.canceled && result.assets) {
        const newDocuments = result.assets.map((asset) => ({
          uri: asset.uri,
          name: asset.name,
          type: asset.mimeType || "application/octet-stream",
          size: asset.size,
        }));
        setUploadedDocuments([...uploadedDocuments, ...newDocuments]);
        Alert.alert("Success", `${newDocuments.length} document(s) added`);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to pick document");
      console.error("Document picker error:", error);
    }
  };

  const removeDocument = (index: number) => {
    const newDocuments = uploadedDocuments.filter((_, i) => i !== index);
    setUploadedDocuments(newDocuments);
  };

  const getCurrentLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const { latitude, longitude } = location.coords;
      setValue("location.latitude", latitude);
      setValue("location.longitude", longitude);

      // Reverse geocode to get address
      const geocode = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (geocode.length > 0) {
        const address = `${geocode[0].street || ""} ${geocode[0].city || ""}, ${geocode[0].region || ""} ${geocode[0].postalCode || ""}`.trim();
        setValue("location.address", address);
      }

      Alert.alert("Success", "Location set successfully!");
    } catch (error) {
      Alert.alert("Error", "Failed to get location. Please enter manually.");
      console.error("Location error:", error);
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const onSubmit = async (data: ProfileFormValues) => {
    setIsLoading(true);
    try {
      // Create FormData for file uploads
      const formData = new FormData();

      // Add profile image if selected
      if (profileImage) {
        const imageUriParts = profileImage.split(".");
        const imageFileType = imageUriParts[imageUriParts.length - 1];
        formData.append("profileImage", {
          uri: profileImage,
          name: `profile.${imageFileType}`,
          type: `image/${imageFileType}`,
        } as any);
      }

      // Add documents
      uploadedDocuments.forEach((doc, index) => {
        const uriParts = doc.uri.split(".");
        const fileType = uriParts[uriParts.length - 1];
        formData.append(`documents`, {
          uri: doc.uri,
          name: doc.name || `document_${index}.${fileType}`,
          type: doc.type,
        } as any);
      });

      // Add JSON data
      formData.append("data", JSON.stringify(data));

      const res = await fetch(`${API_BASE_URL}/list/mechanics/${user?._id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
        body: formData,
      });

      if (res.ok) {
        Alert.alert("Success", "Profile updated successfully!");
      } else {
        const errorData = await res.json();
        Alert.alert("Error", errorData.error || "Failed to update profile");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to update profile");
      console.error("Submit error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const specialization = [
    "Engine Repair",
    "Brake Systems",
    "Electrical",
    "AC/Heating",
    "Suspension",
    "Exhaust",
    "Diagnostics",
    "General Maintenance",
  ];

  const daysOfWeek = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
  ];

  const dayLabels: { [key: string]: string } = {
    monday: "Monday",
    tuesday: "Tuesday",
    wednesday: "Wednesday",
    thursday: "Thursday",
    friday: "Friday",
    saturday: "Saturday",
    sunday: "Sunday",
  };

  const workingHours = watch("availability.workingHours");

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
    >
      <LinearGradient
        colors={['#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => {
              if (onBack) {
                onBack();
              }
            }}
          >
            <LinearGradient
              colors={['#667eea', '#764ba2']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.backButtonGradient}
            >
              <Text style={styles.backButtonText}>← Back</Text>
            </LinearGradient>
          </TouchableOpacity>
          <Text style={styles.title}>{formTitle}</Text>
          <Text style={styles.subtitle}>{formSubtitle}</Text>
        </View>
      </LinearGradient>
      {profileLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#667eea" />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      ) : (
        <Animated.View 
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {/* Profile Photo Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Profile Photo</Text>
            <View style={styles.photoContainer}>
              {profileImage ? (
                <Image source={{ uri: profileImage }} style={styles.profileImage} />
              ) : (
                <View style={styles.placeholderImage}>
                  <Text style={styles.placeholderText}>No Photo</Text>
                </View>
              )}
              <TouchableOpacity
                style={styles.photoButton}
                onPress={pickImage}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={['#667eea', '#764ba2', '#f093fb']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.photoButtonGradient}
                >
                  <Text style={styles.photoButtonText}>
                    {profileImage ? "Change Photo" : "Add Photo"}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>

          {/* Basic Information Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Basic Information</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>First Name *</Text>
              <Controller
                control={control}
                name="firstName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[
                      styles.input,
                      errors.firstName && styles.inputError,
                    ]}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    placeholder="Enter your first name"
                  />
                )}
              />
              {errors.firstName && (
                <Text style={styles.errorText}>{errors.firstName.message}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Last Name *</Text>
              <Controller
                control={control}
                name="lastName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[styles.input, errors.lastName && styles.inputError]}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    placeholder="Enter your last name"
                  />
                )}
              />
              {errors.lastName && (
                <Text style={styles.errorText}>{errors.lastName.message}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Username *</Text>
              <Controller
                control={control}
                name="username"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[styles.input, styles.inputDisabled]}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    editable={false}
                  />
                )}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email *</Text>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[styles.input, styles.inputDisabled]}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    editable={false}
                    keyboardType="email-address"
                  />
                )}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Phone Number</Text>
              <Controller
                control={control}
                name="phoneNumber"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={styles.input}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    placeholder="(555) 123-4567"
                    keyboardType="phone-pad"
                  />
                )}
              />
            </View>

            <TouchableOpacity
              style={styles.expandableHeader}
              onPress={() => toggleSection("experience")}
            >
              <Text style={styles.expandableTitle}>Years of Experience</Text>
              <Text style={styles.expandableArrow}>
                {expandedSections.experience ? "▼" : "▶"}
              </Text>
            </TouchableOpacity>
            {expandedSections.experience && (
              <View style={styles.expandableContent}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Years of Experience</Text>
                  <Controller
                    control={control}
                    name="experience"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <TextInput
                        style={styles.input}
                        onBlur={onBlur}
                        onChangeText={(text) =>
                          onChange(parseInt(text) || 0)
                        }
                        value={value?.toString() || "0"}
                        placeholder="0"
                        keyboardType="numeric"
                      />
                    )}
                  />
                </View>
              </View>
            )}
          </View>

          {/* Location Section */}
          <View style={[styles.section, styles.locationSection]}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Service Location</Text>
              <View style={styles.requiredBadge}>
                <Text style={styles.requiredBadgeText}>
                  Required for Bookings
                </Text>
              </View>
            </View>
            <Text style={styles.sectionDescription}>
              Set your service location so customers can find mechanics nearby
            </Text>

            <TouchableOpacity
              style={styles.primaryExpandable}
              onPress={() => toggleSection("location")}
            >
              <Text style={styles.expandableTitle}>
                Click to Add Location Details
              </Text>
              <Text style={styles.expandableSubtitle}>
                Required for customers to find you
              </Text>
              <Text style={styles.expandableArrow}>
                {expandedSections.location ? "▼" : "▶"}
              </Text>
            </TouchableOpacity>

            {expandedSections.location && (
              <View style={styles.expandableContent}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Service Address *</Text>
                  <Controller
                    control={control}
                    name="location.address"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <TextInput
                        style={styles.input}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value || ""}
                        placeholder="123 Main St, City, State ZIP"
                      />
                    )}
                  />
                  <TouchableOpacity
                    style={styles.geoButton}
                    onPress={getCurrentLocation}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={['#667eea', '#764ba2', '#ff6b35']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.geoButtonGradient}
                    >
                      <Text style={styles.geoButtonText}>
                        📍 Use Current Location
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>

                <View style={styles.inputRow}>
                  <View style={styles.inputHalf}>
                    <Text style={styles.label}>Latitude</Text>
                    <Controller
                      control={control}
                      name="location.latitude"
                      render={({ field: { onChange, onBlur, value } }) => (
                        <TextInput
                          style={styles.input}
                          onBlur={onBlur}
                          onChangeText={(text) =>
                            onChange(parseFloat(text) || undefined)
                          }
                          value={value?.toString() || ""}
                          placeholder="40.7128"
                          keyboardType="numeric"
                        />
                      )}
                    />
                  </View>
                  <View style={styles.inputHalf}>
                    <Text style={styles.label}>Longitude</Text>
                    <Controller
                      control={control}
                      name="location.longitude"
                      render={({ field: { onChange, onBlur, value } }) => (
                        <TextInput
                          style={styles.input}
                          onBlur={onBlur}
                          onChangeText={(text) =>
                            onChange(parseFloat(text) || undefined)
                          }
                          value={value?.toString() || ""}
                          placeholder="-74.0060"
                          keyboardType="numeric"
                        />
                      )}
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Service Radius (miles) *</Text>
                  <Controller
                    control={control}
                    name="location.serviceRadius"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <TextInput
                        style={styles.input}
                        onBlur={onBlur}
                        onChangeText={(text) =>
                          onChange(parseInt(text) || 25)
                        }
                        value={value?.toString() || "25"}
                        placeholder="25"
                        keyboardType="numeric"
                      />
                    )}
                  />
                  <Text style={styles.helpText}>
                    Maximum distance you're willing to travel for service calls
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* Professional Information Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Professional Information</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Specialization *</Text>
              <Controller
                control={control}
                name="specialization"
                render={({ field: { onChange, value } }) => (
                  <View>
                    {specialization.map((spec) => {
                      const isSelected = value?.includes(spec) || false;
                      return (
                        <TouchableOpacity
                          key={spec}
                          style={[
                            styles.checkboxOption,
                            isSelected && styles.checkboxOptionSelected,
                          ]}
                          onPress={() => {
                            const currentValue = value || [];
                            if (isSelected) {
                              onChange(
                                currentValue.filter((item: string) => item !== spec)
                              );
                            } else {
                              onChange([...currentValue, spec]);
                            }
                          }}
                        >
                          <View
                            style={[
                              styles.checkbox,
                              isSelected && styles.checkboxSelected,
                            ]}
                          >
                            {isSelected && (
                              <Text style={styles.checkmark}>✓</Text>
                            )}
                          </View>
                          <Text
                            style={[
                              styles.checkboxText,
                              isSelected && styles.checkboxTextSelected,
                            ]}
                          >
                            {spec}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
              />
              {errors.specialization && (
                <Text style={styles.errorText}>
                  {errors.specialization.message}
                </Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Bio</Text>
              <Controller
                control={control}
                name="bio"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[styles.textArea]}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value || ""}
                    placeholder="Tell customers about your experience and expertise..."
                    multiline
                    numberOfLines={4}
                  />
                )}
              />
              <Text style={styles.helpText}>Max 500 characters</Text>
              {errors.bio && (
                <Text style={styles.errorText}>{errors.bio.message}</Text>
              )}
            </View>
          </View>

          {/* Pricing Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Pricing Information</Text>

            <View style={styles.inputRow}>
              <View style={styles.inputHalf}>
                <Text style={styles.label}>Hourly Rate ($)</Text>
                <Controller
                  control={control}
                  name="pricing.hourlyRate"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <View style={styles.inputWithIcon}>
                      <Text style={styles.inputIcon}>$</Text>
                      <TextInput
                        style={[styles.input, styles.inputWithIconInput]}
                        onBlur={onBlur}
                        onChangeText={(text) =>
                          onChange(parseFloat(text) || 0)
                        }
                        value={value?.toString() || ""}
                        placeholder="0.00"
                        keyboardType="numeric"
                      />
                    </View>
                  )}
                />
              </View>
              <View style={styles.inputHalf}>
                <Text style={styles.label}>Minimum Charge ($)</Text>
                <Controller
                  control={control}
                  name="pricing.minimumCharge"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <View style={styles.inputWithIcon}>
                      <Text style={styles.inputIcon}>$</Text>
                      <TextInput
                        style={[styles.input, styles.inputWithIconInput]}
                        onBlur={onBlur}
                        onChangeText={(text) =>
                          onChange(parseFloat(text) || 0)
                        }
                        value={value?.toString() || ""}
                        placeholder="0.00"
                        keyboardType="numeric"
                      />
                    </View>
                  )}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Travel Fee ($)</Text>
              <Controller
                control={control}
                name="pricing.travelFee"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View style={styles.inputWithIcon}>
                    <Text style={styles.inputIcon}>$</Text>
                    <TextInput
                      style={[styles.input, styles.inputWithIconInput]}
                      onBlur={onBlur}
                      onChangeText={(text) => onChange(parseFloat(text) || 0)}
                      value={value?.toString() || ""}
                      placeholder="0.00"
                      keyboardType="numeric"
                    />
                  </View>
                )}
              />
              <Text style={styles.helpText}>
                Additional fee for travel outside your base location
              </Text>
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.switchContainer}>
                <Text style={styles.label}>Accepts Insurance</Text>
                <Controller
                  control={control}
                  name="pricing.acceptsInsurance"
                  render={({ field: { onChange, value } }) => (
                    <Switch
                      value={value}
                      onValueChange={onChange}
                      trackColor={{ false: "#767577", true: "#81b0ff" }}
                      thumbColor={value ? "#f5dd4b" : "#f4f3f4"}
                    />
                  )}
                />
              </View>
            </View>
          </View>

          {/* Business Information Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Business Information</Text>

            <TouchableOpacity
              style={styles.expandableHeader}
              onPress={() => toggleSection("business")}
            >
              <Text style={styles.expandableTitle}>Business Details</Text>
              <Text style={styles.expandableArrow}>
                {expandedSections.business ? "▼" : "▶"}
              </Text>
            </TouchableOpacity>

            {expandedSections.business && (
              <View style={styles.expandableContent}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Business Name</Text>
                  <Controller
                    control={control}
                    name="businessInfo.businessName"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <TextInput
                        style={styles.input}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value || ""}
                        placeholder="ABC Auto Repair"
                      />
                    )}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Business License Number</Text>
                  <Controller
                    control={control}
                    name="businessInfo.businessLicense"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <TextInput
                        style={styles.input}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value || ""}
                        placeholder="Enter license number"
                      />
                    )}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Insurance Provider</Text>
                  <Controller
                    control={control}
                    name="businessInfo.insuranceProvider"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <TextInput
                        style={styles.input}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value || ""}
                        placeholder="Insurance Company Name"
                      />
                    )}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Insurance Policy Number</Text>
                  <Controller
                    control={control}
                    name="businessInfo.insurancePolicyNumber"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <TextInput
                        style={styles.input}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value || ""}
                        placeholder="Policy number"
                      />
                    )}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Insurance Expiry Date</Text>
                  <Controller
                    control={control}
                    name="businessInfo.insuranceExpiry"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <TextInput
                        style={styles.input}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value || ""}
                        placeholder="YYYY-MM-DD"
                      />
                    )}
                  />
                </View>
              </View>
            )}
          </View>

          {/* Availability Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Working Hours & Availability
            </Text>

            <TouchableOpacity
              style={styles.expandableHeader}
              onPress={() => toggleSection("availability")}
            >
              <Text style={styles.expandableTitle}>Set Your Availability</Text>
              <Text style={styles.expandableArrow}>
                {expandedSections.availability ? "▼" : "▶"}
              </Text>
            </TouchableOpacity>

            {expandedSections.availability && (
              <View style={styles.expandableContent}>
                <View style={styles.inputGroup}>
                  <View style={styles.switchContainer}>
                    <Text style={styles.label}>Currently Available</Text>
                    <Controller
                      control={control}
                      name="availability.isAvailable"
                      render={({ field: { onChange, value } }) => (
                        <Switch
                          value={value}
                          onValueChange={onChange}
                          trackColor={{ false: "#767577", true: "#81b0ff" }}
                          thumbColor={value ? "#f5dd4b" : "#f4f3f4"}
                        />
                      )}
                    />
                  </View>
                </View>

                <View style={styles.hoursGrid}>
                  {daysOfWeek.map((day) => {
                    const daySchedule = workingHours?.[day];
                    const isWorking = daySchedule?.isWorking || false;

                    return (
                      <View key={day} style={styles.daySchedule}>
                        <TouchableOpacity
                          style={styles.dayCheckbox}
                          onPress={() => {
                            const currentHours = workingHours || {};
                            setValue(
                              `availability.workingHours.${day}.isWorking`,
                              !isWorking
                            );
                            if (!isWorking) {
                              setValue(
                                `availability.workingHours.${day}.start`,
                                "09:00"
                              );
                              setValue(
                                `availability.workingHours.${day}.end`,
                                "17:00"
                              );
                            }
                          }}
                        >
                          <View
                            style={[
                              styles.checkbox,
                              isWorking && styles.checkboxSelected,
                            ]}
                          >
                            {isWorking && (
                              <Text style={styles.checkmark}>✓</Text>
                            )}
                          </View>
                          <Text
                            style={[
                              styles.dayLabel,
                              isWorking && styles.dayLabelSelected,
                            ]}
                          >
                            {dayLabels[day]}
                          </Text>
                        </TouchableOpacity>
                        <View style={styles.timeInputs}>
                          <Controller
                            control={control}
                            name={`availability.workingHours.${day}.start`}
                            render={({ field: { onChange, value } }) => (
                              <TextInput
                                style={[
                                  styles.timeInput,
                                  !isWorking && styles.timeInputDisabled,
                                ]}
                                onChangeText={onChange}
                                value={value || ""}
                                placeholder="09:00"
                                editable={isWorking}
                              />
                            )}
                          />
                          <Text style={styles.timeSeparator}>to</Text>
                          <Controller
                            control={control}
                            name={`availability.workingHours.${day}.end`}
                            render={({ field: { onChange, value } }) => (
                              <TextInput
                                style={[
                                  styles.timeInput,
                                  !isWorking && styles.timeInputDisabled,
                                ]}
                                onChangeText={onChange}
                                value={value || ""}
                                placeholder="17:00"
                                editable={isWorking}
                              />
                            )}
                          />
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            )}
          </View>

          {/* Documents Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Documents & Certifications</Text>
            <Text style={styles.sectionDescription}>
              Upload certifications, licenses, insurance documents, etc.
            </Text>

            <TouchableOpacity
              style={styles.uploadButton}
              onPress={pickDocument}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#667eea', '#764ba2', '#4facfe']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.uploadButtonGradient}
              >
                <Text style={styles.uploadButtonText}>📄 Upload Documents</Text>
              </LinearGradient>
            </TouchableOpacity>

            {uploadedDocuments.length > 0 && (
              <View style={styles.documentsList}>
                {uploadedDocuments.map((doc, index) => (
                  <View key={index} style={styles.documentItem}>
                    <Text style={styles.documentName} numberOfLines={1}>
                      {doc.name}
                    </Text>
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => removeDocument(index)}
                    >
                      <Text style={styles.removeButtonText}>✕</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </View>

          <TouchableOpacity
            style={[styles.saveButton, isLoading && styles.saveButtonDisabled]}
            onPress={handleSubmit(onSubmit)}
            disabled={isLoading}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={isLoading ? ['#cccccc', '#999999'] : ['#667eea', '#764ba2', '#ff6b35', '#4facfe', '#00f2fe']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.saveButtonGradient}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.saveButtonText}>{buttonText}</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f0f2f5",
  },
  scrollContent: {
    paddingBottom: 20,
  },
  headerGradient: {
    paddingTop: 50,
    ...Platform.select({
      web: {
        boxShadow: "0 8px 32px rgba(102, 126, 234, 0.3)",
      },
      default: {},
    }),
  },
  header: {
    padding: 20,
    paddingTop: 0,
  },
  backButton: {
    marginBottom: 10,
    borderRadius: 20,
    overflow: "hidden",
    alignSelf: "flex-start",
    ...Platform.select({
      web: {
        boxShadow: "0 4px 15px rgba(102, 126, 234, 0.4)",
      },
      default: {
        shadowColor: "#667eea",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
      },
    }),
  },
  backButtonGradient: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  backButtonText: {
    fontSize: 16,
    color: "#fff",
    fontWeight: "600",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#fff",
    marginTop: 8,
    textShadowColor: "rgba(0, 0, 0, 0.2)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 15,
    color: "#fff",
    marginTop: 4,
    marginBottom: 10,
    opacity: 0.95,
  },
  loadingContainer: {
    padding: 40,
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    color: "#666",
  },
  content: {
    padding: 20,
  },
  section: {
    backgroundColor: "#fff",
    padding: 24,
    marginBottom: 24,
    borderRadius: 20,
    ...Platform.select({
      web: {
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(255, 255, 255, 0.5) inset, 0 20px 60px rgba(102, 126, 234, 0.15)",
      },
      default: {
        shadowColor: "#667eea",
        shadowOffset: {
          width: 0,
          height: 8,
        },
        shadowOpacity: 0.15,
        shadowRadius: 20,
        elevation: 10,
      },
    }),
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  locationSection: {
    borderWidth: 2,
    borderColor: "transparent",
    ...Platform.select({
      web: {
        background: "linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.9) 100%) padding-box, linear-gradient(135deg, #667eea 0%, #764ba2 25%, #ff6b35 50%, #4facfe 75%, #00f2fe 100%) border-box",
        boxShadow: "0 8px 32px rgba(102, 126, 234, 0.2), 0 0 40px rgba(255, 107, 53, 0.3)",
      },
      default: {
        borderColor: "#667eea",
      },
    }),
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    background: Platform.select({
      web: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      default: undefined,
    }),
    ...Platform.select({
      web: {
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        backgroundClip: "text",
      },
      default: {
        color: "#667eea",
      },
    }),
    marginBottom: 15,
  },
  sectionDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 15,
  },
  requiredBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    ...Platform.select({
      web: {
        background: "linear-gradient(135deg, #ff6b35 0%, #feca57 100%)",
        boxShadow: "0 4px 15px rgba(255, 107, 53, 0.4), 0 0 20px rgba(254, 202, 87, 0.3)",
      },
      default: {
        backgroundColor: "#ff6b35",
      },
    }),
  },
  requiredBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
    marginBottom: 5,
  },
  input: {
    borderWidth: 2,
    borderColor: "#e0e7ff",
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    backgroundColor: "#fff",
    ...Platform.select({
      web: {
        boxShadow: "0 2px 10px rgba(0, 0, 0, 0.05)",
        transition: "all 0.3s ease",
      },
      default: {
        shadowColor: "#667eea",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
      },
    }),
  },
  inputDisabled: {
    backgroundColor: "#f8f8f8",
    color: "#666",
  },
  inputError: {
    borderColor: "#ff4444",
  },
  inputRow: {
    flexDirection: "row",
    gap: 10,
  },
  inputHalf: {
    flex: 1,
  },
  inputWithIcon: {
    flexDirection: "row",
    alignItems: "center",
    position: "relative",
  },
  inputIcon: {
    position: "absolute",
    left: 12,
    zIndex: 1,
    fontSize: 18,
    fontWeight: "700",
    color: "#007AFF",
  },
  inputWithIconInput: {
    paddingLeft: 38,
  },
  textArea: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#fff",
    minHeight: 100,
    textAlignVertical: "top",
  },
  helpText: {
    fontSize: 12,
    color: "#888",
    marginTop: 5,
    fontStyle: "italic",
  },
  errorText: {
    color: "#ff4444",
    fontSize: 12,
    marginTop: 5,
  },
  expandableHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#f8f9ff",
    borderRadius: 8,
    marginBottom: 10,
  },
  primaryExpandable: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#007AFF",
    borderRadius: 8,
    marginBottom: 10,
  },
  expandableTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    flex: 1,
  },
  expandableSubtitle: {
    fontSize: 12,
    color: "#fff",
    opacity: 0.9,
  },
  expandableArrow: {
    fontSize: 14,
    color: "#333",
    fontWeight: "bold",
  },
  expandableContent: {
    paddingTop: 10,
  },
  checkboxOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: "#fff",
  },
  checkboxOptionSelected: {
    borderColor: "#007AFF",
    backgroundColor: "#f0f8ff",
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: "#ddd",
    borderRadius: 4,
    marginRight: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  checkboxSelected: {
    borderColor: "#007AFF",
    backgroundColor: "#007AFF",
  },
  checkmark: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  checkboxText: {
    fontSize: 16,
    color: "#333",
    flex: 1,
  },
  checkboxTextSelected: {
    color: "#007AFF",
    fontWeight: "500",
  },
  switchContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  geoButton: {
    marginTop: 10,
    borderRadius: 25,
    overflow: "hidden",
    ...Platform.select({
      web: {
        boxShadow: "0 4px 20px rgba(102, 126, 234, 0.4), 0 0 30px rgba(255, 107, 53, 0.3)",
      },
      default: {
        shadowColor: "#667eea",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 8,
      },
    }),
  },
  geoButtonGradient: {
    padding: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  geoButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  hoursGrid: {
    marginTop: 10,
  },
  daySchedule: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: "#fff",
  },
  dayCheckbox: {
    flexDirection: "row",
    alignItems: "center",
    minWidth: 120,
  },
  dayLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginLeft: 8,
  },
  dayLabelSelected: {
    color: "#007AFF",
  },
  timeInputs: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 10,
  },
  timeInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 8,
    fontSize: 14,
    backgroundColor: "#fff",
  },
  timeInputDisabled: {
    backgroundColor: "#f5f5f5",
    opacity: 0.5,
  },
  timeSeparator: {
    color: "#666",
    fontSize: 14,
    fontWeight: "600",
  },
  photoContainer: {
    alignItems: "center",
    marginBottom: 15,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 10,
  },
  placeholderImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#e0e0e0",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  placeholderText: {
    color: "#999",
    fontSize: 14,
  },
  photoButton: {
    borderRadius: 25,
    minWidth: 150,
    overflow: "hidden",
    ...Platform.select({
      web: {
        boxShadow: "0 4px 20px rgba(102, 126, 234, 0.4)",
      },
      default: {
        shadowColor: "#667eea",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
      },
    }),
  },
  photoButtonGradient: {
    padding: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  photoButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  uploadButton: {
    borderRadius: 25,
    marginBottom: 15,
    overflow: "hidden",
    ...Platform.select({
      web: {
        boxShadow: "0 4px 20px rgba(102, 126, 234, 0.4)",
      },
      default: {
        shadowColor: "#667eea",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
      },
    }),
  },
  uploadButtonGradient: {
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  uploadButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  documentsList: {
    marginTop: 10,
  },
  documentItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: "#f9f9f9",
  },
  documentName: {
    flex: 1,
    fontSize: 14,
    color: "#333",
    marginRight: 10,
  },
  removeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#ff4444",
    justifyContent: "center",
    alignItems: "center",
  },
  removeButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  saveButton: {
    borderRadius: 25,
    marginTop: 20,
    marginBottom: 40,
    overflow: "hidden",
    ...Platform.select({
      web: {
        boxShadow: "0 8px 30px rgba(102, 126, 234, 0.5), 0 0 60px rgba(255, 107, 53, 0.4)",
      },
      default: {
        shadowColor: "#667eea",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.5,
        shadowRadius: 20,
        elevation: 12,
      },
    }),
  },
  saveButtonGradient: {
    padding: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  saveButtonDisabled: {
    ...Platform.select({
      web: {
        boxShadow: "none",
      },
      default: {},
    }),
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
});
