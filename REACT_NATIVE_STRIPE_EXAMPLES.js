/**
 * React Native Stripe Subscription Integration Examples
 * 
 * This file contains complete, ready-to-use examples for integrating
 * Stripe subscriptions with your React Native app.
 * 
 * Install required packages:
 * npm install @react-native-stripe-sdk/stripe-react-native stripe react-native-screens react-native-safe-area-context
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import {
  StripeProvider,
  useStripe,
  CardField,
  useConfirmPayment,
} from '@react-native-stripe-sdk/stripe-react-native';

const API_URL = 'http://your-backend.com/api/payment'; // Change to your backend URL

// ===== Example 1: Simple Customer Creation =====

export const CreateCustomerScreen = () => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreateCustomer = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter an email');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/stripe/create-customer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          name: name.trim() || 'Unnamed Customer',
          metadata: {
            createdAt: new Date().toISOString(),
            source: 'mobile-app',
          },
        }),
      });

      const data = await response.json();

      if (data.success) {
        Alert.alert('Success', `Customer created!\nID: ${data.customerId}`);
        setEmail('');
        setName('');
      } else {
        Alert.alert('Error', data.message);
      }
    } catch (error) {
      Alert.alert('Error', `Failed to create customer: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Create Customer</Text>

      <TextInput
        style={styles.input}
        placeholder="Email address"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        editable={!loading}
      />

      <TextInput
        style={styles.input}
        placeholder="Full name (optional)"
        value={name}
        onChangeText={setName}
        editable={!loading}
      />

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleCreateCustomer}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>Create Customer</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

// ===== Example 2: Payment Intent Creation =====

export const CreatePaymentIntentScreen = ({ customerId }) => {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreateIntent = async () => {
    if (!amount.trim() || !customerId) {
      Alert.alert('Error', 'Amount and customer ID are required');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/stripe/create-intent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: parseFloat(amount),
          currency: 'usd',
          customerId: customerId,
          description: 'Marketplace payment',
          metadata: {
            userId: 'user123',
          },
        }),
      });

      const data = await response.json();

      if (data.success) {
        Alert.alert('Success', `Intent created!\nSecret: ${data.clientSecret}`);
        setAmount('');
      } else {
        Alert.alert('Error', data.message);
      }
    } catch (error) {
      Alert.alert('Error', `Failed to create intent: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Create Payment Intent</Text>

      <Text style={styles.label}>Customer ID: {customerId}</Text>

      <TextInput
        style={styles.input}
        placeholder="Amount (USD)"
        value={amount}
        onChangeText={setAmount}
        keyboardType="decimal-pad"
        editable={!loading}
      />

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleCreateIntent}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>Create Intent</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

// ===== Example 3: Subscription Creation with Card =====

export const SubscriptionCheckoutScreen = ({ customerId }) => {
  const stripe = useStripe();
  const [cardDetails, setCardDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [priceId, setPriceId] = useState('');

  const handleCreateSubscription = async () => {
    if (!cardDetails?.complete) {
      Alert.alert('Error', 'Please enter complete card details');
      return;
    }

    if (!priceId.trim()) {
      Alert.alert('Error', 'Please enter a Stripe price ID');
      return;
    }

    if (!customerId) {
      Alert.alert('Error', 'Customer ID is required');
      return;
    }

    setLoading(true);
    try {
      // Step 1: Create payment method from card
      const { paymentMethod, error } = await stripe.createPaymentMethod({
        type: 'Card',
      });

      if (error) {
        Alert.alert('Error', `Card error: ${error.message}`);
        setLoading(false);
        return;
      }

      // Step 2: Create subscription on backend
      const response = await fetch(`${API_URL}/stripe/create-subscription`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerId: customerId,
          priceId: priceId.trim(),
          paymentMethodId: paymentMethod?.id,
          metadata: {
            plan: 'premium',
            source: 'mobile-app',
          },
        }),
      });

      const data = await response.json();

      if (data.success) {
        Alert.alert(
          'Success',
          `Subscription created!\nSubscription ID: ${data.subscriptionId}\nStatus: ${data.status}`
        );
        setPriceId('');
        setCardDetails(null);
      } else {
        Alert.alert('Error', data.message);
      }
    } catch (error) {
      Alert.alert('Error', `Failed to create subscription: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Subscribe to Premium</Text>

      <Text style={styles.label}>Customer ID: {customerId}</Text>

      <TextInput
        style={styles.input}
        placeholder="Stripe Price ID (price_xxxxx)"
        value={priceId}
        onChangeText={setPriceId}
        autoCapitalize="none"
        editable={!loading}
      />

      <Text style={styles.label}>Card Details</Text>
      <CardField
        postalCodeEnabled={true}
        onCardChange={setCardDetails}
        style={{
          width: '100%',
          height: 50,
          marginVertical: 10,
        }}
      />

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleCreateSubscription}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>Subscribe Now</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

// ===== Example 4: Subscription Management Screen =====

export const SubscriptionManagementScreen = ({ customerId, subscriptionId }) => {
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchSubscription = useCallback(async () => {
    if (!subscriptionId) {
      Alert.alert('Error', 'Subscription ID is required');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `${API_URL}/stripe/subscription/${subscriptionId}`
      );

      const data = await response.json();

      if (data.success) {
        setSubscription(data);
      } else {
        Alert.alert('Error', data.message);
      }
    } catch (error) {
      Alert.alert('Error', `Failed to fetch subscription: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }, [subscriptionId]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchSubscription();
    setRefreshing(false);
  };

  const handleCancelSubscription = () => {
    Alert.alert(
      'Confirm Cancellation',
      'Are you sure you want to cancel your subscription?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: performCancelSubscription,
        },
      ]
    );
  };

  const performCancelSubscription = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/stripe/cancel-subscription`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subscriptionId: subscriptionId,
          immediate: true,
        }),
      });

      const data = await response.json();

      if (data.success) {
        Alert.alert('Success', 'Your subscription has been cancelled');
        await fetchSubscription();
      } else {
        Alert.alert('Error', data.message);
      }
    } catch (error) {
      Alert.alert('Error', `Failed to cancel subscription: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchSubscription();
  }, [fetchSubscription]);

  if (!subscription && loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#0066cc" />
      </View>
    );
  }

  if (!subscription) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Subscription not found</Text>
      </View>
    );
  }

  const startDate = new Date(subscription.currentPeriodStart * 1000);
  const endDate = new Date(subscription.currentPeriodEnd * 1000);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    >
      <Text style={styles.title}>Subscription Details</Text>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Status</Text>
        <Text
          style={[
            styles.cardValue,
            {
              color: subscription.status === 'active' ? '#00aa00' : '#aa0000',
            },
          ]}
        >
          {subscription.status.toUpperCase()}
        </Text>

        <Text style={styles.cardLabel}>Subscription ID</Text>
        <Text style={styles.cardValue}>{subscription.subscriptionId}</Text>

        <Text style={styles.cardLabel}>Current Period</Text>
        <Text style={styles.cardValue}>
          {startDate.toLocaleDateString()} - {endDate.toLocaleDateString()}
        </Text>

        <Text style={styles.cardLabel}>Customer ID</Text>
        <Text style={styles.cardValue}>{subscription.customerId}</Text>

        {subscription.metadata && Object.keys(subscription.metadata).length > 0 && (
          <>
            <Text style={styles.cardLabel}>Metadata</Text>
            {Object.entries(subscription.metadata).map(([key, value]) => (
              <Text key={key} style={styles.cardValue}>
                {key}: {String(value)}
              </Text>
            ))}
          </>
        )}
      </View>

      {subscription.status === 'active' && (
        <TouchableOpacity
          style={[styles.button, styles.cancelButton]}
          onPress={handleCancelSubscription}
          disabled={loading}
        >
          <Text style={styles.buttonText}>Cancel Subscription</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleRefresh}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>Refresh</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

// ===== Example 5: List Customer Subscriptions =====

export const SubscriptionsListScreen = ({ customerId }) => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchSubscriptions = useCallback(async () => {
    if (!customerId) {
      Alert.alert('Error', 'Customer ID is required');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `${API_URL}/stripe/customer/${customerId}/subscriptions`
      );

      const data = await response.json();

      if (data.success) {
        setSubscriptions(data.subscriptions);
      } else {
        Alert.alert('Error', data.message);
      }
    } catch (error) {
      Alert.alert('Error', `Failed to fetch subscriptions: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  React.useEffect(() => {
    fetchSubscriptions();
  }, [fetchSubscriptions]);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#0066cc" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>My Subscriptions</Text>

      {subscriptions.length === 0 ? (
        <Text style={styles.emptyText}>No active subscriptions</Text>
      ) : (
        subscriptions.map((subscription) => (
          <View key={subscription.id} style={styles.card}>
            <Text style={styles.cardLabel}>Subscription ID</Text>
            <Text style={styles.cardValue}>{subscription.id}</Text>

            <Text style={styles.cardLabel}>Status</Text>
            <Text
              style={[
                styles.cardValue,
                {
                  color:
                    subscription.status === 'active'
                      ? '#00aa00'
                      : subscription.status === 'canceled'
                      ? '#aa0000'
                      : '#ff9900',
                },
              ]}
            >
              {subscription.status.toUpperCase()}
            </Text>

            {subscription.items && subscription.items.data && (
              <>
                <Text style={styles.cardLabel}>Items</Text>
                {subscription.items.data.map((item, idx) => (
                  <Text key={idx} style={styles.cardValue}>
                    Price: {item.price.id}
                  </Text>
                ))}
              </>
            )}
          </View>
        ))
      )}

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={fetchSubscriptions}
        disabled={loading}
      >
        <Text style={styles.buttonText}>Refresh List</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

// ===== Main App Component with Provider =====

export default function StripeSubscriptionApp() {
  return (
    <StripeProvider publishableKey="pk_test_your_publishable_key">
      <SafeAreaView style={styles.safe}>
        {/* Use one of the screens above, or create a main navigation stack */}
        <CreateCustomerScreen />
      </SafeAreaView>
    </StripeProvider>
  );
}

// ===== Styles =====

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#666',
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  button: {
    backgroundColor: '#0066cc',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: '#cc0000',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginVertical: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#0066cc',
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#999',
    textTransform: 'uppercase',
    marginBottom: 4,
    marginTop: 8,
  },
  cardValue: {
    fontSize: 14,
    color: '#333',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginTop: 32,
  },
  errorText: {
    fontSize: 16,
    color: '#cc0000',
    textAlign: 'center',
  },
});
