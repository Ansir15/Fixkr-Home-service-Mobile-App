import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from 'react-native';
import Colors from '../../constants/Colors';
import Strings from '../../constants/Strings';
import InputField from '../../components/InputField';
import CustomButton from '../../components/CustomButton';
import { useAuth } from '../../hooks/useAuth';
import { validateEmail, validatePassword } from '../../utils/validators';
import { showAlert } from '../../utils/confirmDialog';

export const LoginScreen = ({ navigation }) => {
  const { login, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [roleSelection, setRoleSelection] = useState(Strings.roleCustomer); // Default role selection
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Set default credentials for testing convenience!
  const setTestCredentials = (role) => {
    setRoleSelection(role);
    if (role === Strings.roleCustomer) {
      setEmail('ansir@customer.com');
      setPassword('password123');
    } else {
      setEmail('john@provider.com');
      setPassword('password123');
    }
  };

  const handleLogin = async () => {
    const newErrors = {};
    if (!validateEmail(email)) {
      newErrors.email = 'Please enter a valid email address.';
    }
    if (!validatePassword(password)) {
      newErrors.password = 'Password must be at least 6 characters.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const loggedUser = await login(email, password);

      if (loggedUser.role !== roleSelection) {
        await logout();
        showAlert(
          'Wrong Account Type',
          `This email is registered as a ${loggedUser.role === Strings.roleProvider ? 'Provider' : 'Customer'}. Please select the correct tab above and try again.`
        );
        return;
      }
    } catch (err) {
      showAlert('Sign In Failed', err.message);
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
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Sign in to continue using {Strings.appName}</Text>
        </View>

        {/* Role Segment Selector */}
        <View style={styles.segmentContainer}>
          <Pressable
            style={[
              styles.segmentItem,
              roleSelection === Strings.roleCustomer && styles.segmentActiveCustomer,
            ]}
            onPress={() => setRoleSelection(Strings.roleCustomer)}
          >
            <Text
              style={[
                styles.segmentText,
                roleSelection === Strings.roleCustomer && styles.segmentActiveText,
              ]}
            >
              Customer
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.segmentItem,
              roleSelection === Strings.roleProvider && styles.segmentActiveProvider,
            ]}
            onPress={() => setRoleSelection(Strings.roleProvider)}
          >
            <Text
              style={[
                styles.segmentText,
                roleSelection === Strings.roleProvider && styles.segmentActiveText,
              ]}
            >
              Provider
            </Text>
          </Pressable>
        </View>

        {/* Inputs */}
        <View style={styles.form}>
          <InputField
            label="Email Address"
            placeholder="name@domain.com"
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

          <Pressable
            style={styles.forgotBtn}
            onPress={() => navigation.navigate('ForgotPassword')}
          >
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </Pressable>

          <CustomButton
            title={Strings.loginButton}
            onPress={handleLogin}
            loading={loading}
            style={[
              styles.submitBtn,
              roleSelection === Strings.roleProvider && { backgroundColor: Colors.secondary },
            ]}
          />
        </View>

        {/* Quick Demo Fills */}
        <View style={styles.demoBox}>
          <Text style={styles.demoLabel}>Quick Testing Logins:</Text>
          <View style={styles.demoBtnRow}>
            <Pressable
              style={[styles.demoBtn, { borderColor: Colors.primary }]}
              onPress={() => setTestCredentials(Strings.roleCustomer)}
            >
              <Text style={[styles.demoBtnText, { color: Colors.primary }]}>Fill Customer</Text>
            </Pressable>
            <Pressable
              style={[styles.demoBtn, { borderColor: Colors.secondary }]}
              onPress={() => setTestCredentials(Strings.roleProvider)}
            >
              <Text style={[styles.demoBtnText, { color: Colors.secondary }]}>Fill Provider</Text>
            </Pressable>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>{"Don't have an account? "}</Text>
          <Pressable onPress={() => navigation.navigate('Register')}>
            <Text style={[styles.footerLink, { color: roleSelection === Strings.roleProvider ? Colors.secondary : Colors.primary }]}>Sign Up</Text>
          </Pressable>
        </View>

        <View style={styles.legalRow}>
          <Pressable onPress={() => navigation.navigate('PrivacyPolicy')}>
            <Text style={styles.legalLink}>Privacy Policy</Text>
          </Pressable>
          <Text style={styles.legalDot}>·</Text>
          <Pressable onPress={() => navigation.navigate('Terms')}>
            <Text style={styles.legalLink}>Terms of Service</Text>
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
    paddingTop: 80,
    paddingBottom: 40,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'flex-start',
    marginBottom: 32,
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
    marginBottom: 24,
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
  forgotBtn: {
    alignSelf: 'flex-end',
    marginBottom: 24,
  },
  forgotText: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  submitBtn: {
    marginTop: 8,
  },
  demoBox: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.gray200,
    borderRadius: 12,
    padding: 12,
    marginTop: 30,
    alignItems: 'center',
  },
  demoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.gray600,
    marginBottom: 8,
  },
  demoBtnRow: {
    flexDirection: 'row',
    gap: 12,
  },
  demoBtn: {
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  demoBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
  },
  footerText: {
    color: Colors.light.textSecondary,
    fontSize: 14,
  },
  footerLink: {
    fontSize: 14,
    fontWeight: '700',
  },
  legalRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    gap: 8,
  },
  legalLink: {
    fontSize: 12,
    color: Colors.gray500,
    fontWeight: '600',
  },
  legalDot: {
    fontSize: 12,
    color: Colors.gray400,
  },
});

export default LoginScreen;
