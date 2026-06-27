import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Alert,
} from 'react-native';
import Colors from '../../constants/Colors';
import Strings from '../../constants/Strings';
import InputField from '../../components/InputField';
import CustomButton from '../../components/CustomButton';
import { useAuth } from '../../hooks/useAuth';
import { validateEmail, validatePassword, validatePhone, validateName } from '../../utils/validators';
import { CATEGORIES } from '../../services/mockDb';

export const RegisterScreen = ({ navigation }) => {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(Strings.roleCustomer);
  
  // Provider dynamic fields
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [rate, setRate] = useState('35');
  const [bio, setBio] = useState('');

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const toggleSkill = (skillId) => {
    if (selectedSkills.includes(skillId)) {
      setSelectedSkills(selectedSkills.filter(s => s !== skillId));
    } else {
      setSelectedSkills([...selectedSkills, skillId]);
    }
  };

  const handleRegister = async () => {
    const newErrors = {};
    if (!validateName(name)) {
      newErrors.name = 'Name must be at least 2 characters.';
    }
    if (!validateEmail(email)) {
      newErrors.email = 'Please enter a valid email address.';
    }
    if (!validatePhone(phone)) {
      newErrors.phone = 'Please enter a valid 10-15 digit phone number.';
    }
    if (!validatePassword(password)) {
      newErrors.password = 'Password must be at least 6 characters.';
    }

    if (role === Strings.roleProvider) {
      if (selectedSkills.length === 0) {
        newErrors.skills = 'Please select at least one skill category.';
      }
      const rateNum = Number(rate);
      if (isNaN(rateNum) || rateNum <= 0) {
        newErrors.rate = 'Please enter a valid hourly rate.';
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const userData = {
        name,
        email,
        phone,
        password,
        role,
      };

      if (role === Strings.roleProvider) {
        userData.skills = selectedSkills;
        userData.rate = Number(rate);
        userData.bio = bio || `Experienced ${selectedSkills.join(', ')} technician.`;
      }

      await register(userData);
      // AuthContext handles state update and routes to appropriate flow automatically
    } catch (err) {
      Alert.alert('Registration Failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Register to find services or list your skills</Text>
        </View>

        {/* Role Segment Selector */}
        <View style={styles.segmentContainer}>
          <Pressable
            style={[
              styles.segmentItem,
              role === Strings.roleCustomer && styles.segmentActiveCustomer,
            ]}
            onPress={() => {
              setRole(Strings.roleCustomer);
              setErrors({});
            }}
          >
            <Text
              style={[
                styles.segmentText,
                role === Strings.roleCustomer && styles.segmentActiveText,
              ]}
            >
              Customer
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.segmentItem,
              role === Strings.roleProvider && styles.segmentActiveProvider,
            ]}
            onPress={() => {
              setRole(Strings.roleProvider);
              setErrors({});
            }}
          >
            <Text
              style={[
                styles.segmentText,
                role === Strings.roleProvider && styles.segmentActiveText,
              ]}
            >
              Provider
            </Text>
          </Pressable>
        </View>

        {/* Form Fields */}
        <View style={styles.form}>
          <InputField
            label="Full Name"
            placeholder="John Doe"
            value={name}
            onChangeText={(text) => {
              setName(text);
              if (errors.name) setErrors({ ...errors, name: null });
            }}
            icon="person-outline"
            autoCapitalize="words"
            error={errors.name}
          />

          <InputField
            label="Email Address"
            placeholder="john@example.com"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (errors.email) setErrors({ ...errors, email: null });
            }}
            icon="mail-outline"
            keyboardType="email-address"
            error={errors.email}
          />

          <InputField
            label="Phone Number"
            placeholder="5550100"
            value={phone}
            onChangeText={(text) => {
              setPhone(text);
              if (errors.phone) setErrors({ ...errors, phone: null });
            }}
            icon="call-outline"
            keyboardType="phone-pad"
            error={errors.phone}
          />

          <InputField
            label="Password"
            placeholder="••••••••"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (errors.password) setErrors({ ...errors, password: null });
            }}
            icon="lock-closed-outline"
            secureTextEntry
            error={errors.password}
          />

          {/* Provider Specific Section */}
          {role === Strings.roleProvider && (
            <View style={styles.providerSection}>
              <Text style={styles.sectionHeader}>Skills & Pricing Setup</Text>
              
              <Text style={styles.skillsLabel}>Select Your Skills:</Text>
              <View style={styles.skillsContainer}>
                {CATEGORIES.map((cat) => {
                  const isChecked = selectedSkills.includes(cat.id);
                  return (
                    <Pressable
                      key={cat.id}
                      style={[
                        styles.skillItem,
                        isChecked && styles.skillItemChecked,
                      ]}
                      onPress={() => {
                        toggleSkill(cat.id);
                        if (errors.skills) setErrors({ ...errors, skills: null });
                      }}
                    >
                      <Text style={[styles.skillItemText, isChecked && styles.skillItemTextChecked]}>
                        {cat.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              {errors.skills && <Text style={styles.errorText}>{errors.skills}</Text>}

              <InputField
                label="Hourly Rate ($)"
                placeholder="35"
                value={rate}
                onChangeText={(text) => {
                  setRate(text);
                  if (errors.rate) setErrors({ ...errors, rate: null });
                }}
                icon="cash-outline"
                keyboardType="numeric"
                error={errors.rate}
                style={{ marginTop: 12 }}
              />

              <InputField
                label="Brief Professional Bio"
                placeholder="E.g. Certified plumber with 5 years experience..."
                value={bio}
                onChangeText={setBio}
                icon="document-text-outline"
                multiline
                numberOfLines={3}
                inputStyle={{ height: 80, textAlignVertical: 'top', paddingVertical: 8 }}
              />
            </View>
          )}

          <CustomButton
            title={Strings.registerButton}
            onPress={handleRegister}
            loading={loading}
            style={[
              styles.submitBtn,
              role === Strings.roleProvider && { backgroundColor: Colors.secondary },
            ]}
          />
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <Pressable onPress={() => navigation.navigate('Login')}>
            <Text style={[styles.footerLink, { color: role === Strings.roleProvider ? Colors.secondary : Colors.primary }]}>Sign In</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.light.text,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    marginTop: 6,
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.gray200,
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  segmentItem: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  segmentActiveCustomer: {
    backgroundColor: Colors.primary,
  },
  segmentActiveProvider: {
    backgroundColor: Colors.secondary,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.gray600,
  },
  segmentActiveText: {
    color: Colors.white,
  },
  form: {
    width: '100%',
  },
  providerSection: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.gray200,
    marginBottom: 16,
  },
  sectionHeader: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.gray800,
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
    paddingBottom: 6,
  },
  skillsLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.gray700,
    marginBottom: 8,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillItem: {
    borderWidth: 1.5,
    borderColor: Colors.gray300,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: Colors.white,
  },
  skillItemChecked: {
    borderColor: Colors.secondary,
    backgroundColor: Colors.secondaryBackground,
  },
  skillItemText: {
    fontSize: 12,
    color: Colors.gray600,
    fontWeight: '600',
  },
  skillItemTextChecked: {
    color: Colors.secondary,
  },
  errorText: {
    fontSize: 12,
    color: Colors.danger,
    marginTop: 4,
    marginLeft: 4,
  },
  submitBtn: {
    marginTop: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  footerText: {
    color: Colors.light.textSecondary,
    fontSize: 14,
  },
  footerLink: {
    fontSize: 14,
    fontWeight: '700',
  },
});

export default RegisterScreen;
