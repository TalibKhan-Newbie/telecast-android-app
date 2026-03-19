// screens/Group.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import axios from 'axios';

const PHP_API_URL = 'https://domain/channels.php'; // Replace with your API URL

export default function GroupScreen() {
  const [channels, setChannels] = useState([]);
  const [newChannel, setNewChannel] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchChannels();
  }, []);

  const fetchChannels = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const response = await axios.post(PHP_API_URL, {
        action: 'fetch',
      });

      if (response.data.success) {
        setChannels(response.data.channels || []);
      } else {
        Alert.alert('Error', 'Failed to load channels');
      }
    } catch (error) {
      console.error('Fetch error:', error);
      Alert.alert('Error', 'Could not connect to server');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const addChannel = async () => {
    const username = newChannel.trim();

    if (!username) {
      Alert.alert('Invalid Input', 'Please enter a channel username');
      return;
    }

    // Ensure it starts with @
    const formattedUsername = username.startsWith('@') ? username : `@${username}`;

    try {
      setLoading(true);
      const response = await axios.post(PHP_API_URL, {
        action: 'add',
        username: formattedUsername,
      });

      if (response.data.success) {
        Alert.alert('Success', `Channel ${formattedUsername} added!`);
        setNewChannel('');
        fetchChannels();
      } else {
        Alert.alert('Error', response.data.message || 'Failed to add channel');
      }
    } catch (error) {
      console.error('Add error:', error);
      Alert.alert('Error', 'Could not connect to server');
    } finally {
      setLoading(false);
    }
  };

  const deleteChannel = async (username) => {
    Alert.alert(
      'Confirm Delete',
      `Remove ${username}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              const response = await axios.post(PHP_API_URL, {
                action: 'delete',
                username: username,
              });

              if (response.data.success) {
                Alert.alert('Deleted', `${username} removed`);
                fetchChannels();
              } else {
                Alert.alert('Error', 'Failed to delete channel');
              }
            } catch (error) {
              console.error('Delete error:', error);
              Alert.alert('Error', 'Could not connect to server');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const renderChannel = ({ item }) => (
    <View style={styles.channelItem}>
      <View style={styles.channelInfo}>
        <Text style={styles.channelIcon}>📢</Text>
        <Text style={styles.channelName}>{item}</Text>
      </View>
      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={() => deleteChannel(item)}
      >
        <Text style={styles.deleteBtnText}>🗑️</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>📋 Manage Channels</Text>
        <Text style={styles.subtitle}>{channels.length} channels</Text>
      </View>

      <View style={styles.addCard}>
        <TextInput
          style={styles.input}
          value={newChannel}
          onChangeText={setNewChannel}
          placeholder="@channel_username"
          placeholderTextColor="#999"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TouchableOpacity
          style={[styles.addBtn, loading && styles.addBtnDisabled]}
          onPress={addChannel}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.addBtnText}>➕ Add</Text>
          )}
        </TouchableOpacity>
      </View>

      {loading && channels.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3498db" />
          <Text style={styles.loadingText}>Loading channels...</Text>
        </View>
      ) : channels.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📭</Text>
          <Text style={styles.emptyText}>No channels added yet</Text>
          <Text style={styles.emptySubtext}>Add a channel to get started</Text>
        </View>
      ) : (
        <FlatList
          data={channels}
          renderItem={renderChannel}
          keyExtractor={(item, index) => index.toString()}
          contentContainerStyle={styles.listContent}
          refreshing={refreshing}
          onRefresh={() => fetchChannels(true)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6fa',
  },
  header: {
    padding: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  addCard: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#2c3e50',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  addBtn: {
    backgroundColor: '#3498db',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 80,
  },
  addBtnDisabled: {
    opacity: 0.6,
  },
  addBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  channelItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  channelInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  channelIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  channelName: {
    fontSize: 16,
    color: '#2c3e50',
    fontWeight: '500',
  },
  deleteBtn: {
    backgroundColor: '#e74c3c',
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteBtnText: {
    fontSize: 18,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: '#7f8c8d',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#95a5a6',
    textAlign: 'center',
  },
});