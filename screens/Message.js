// screens/Message.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  Platform,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import * as Clipboard from '@react-native-clipboard/clipboard';
import axios from 'axios';
import { SafeAreaView } from 'react-native-safe-area-context';

const YOUR_BOT_TOKEN = 'Botfather Bot Token';
const PHP_API_URL = '/channel.php'; // Replace with your API URL

// Hard-coded message template (NOT shown in UI)
const MESSAGE_TEMPLATE = `@channel</b>

Hey .....`;

export default function MessageScreen() {
  const [channels, setChannels] = useState([]);
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [streamLink, setStreamLink] = useState('');
  const [localImage, setLocalImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchingChannels, setFetchingChannels] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchChannels();
  }, []);

  const fetchChannels = async () => {
    try {
      setFetchingChannels(true);
      const response = await axios.post(PHP_API_URL, {
        action: 'fetch',
      });
      
      if (response.data.success) {
        setChannels(response.data.channels || []);
      } else {
        Alert.alert('Error', 'Failed to load channels');
      }
    } catch (error) {
      console.error('Fetch channels error:', error);
      Alert.alert('Error', 'Could not connect to server');
    } finally {
      setFetchingChannels(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchChannels();
    setRefreshing(false);
  };

  const pasteTo = async (setter) => {
    try {
      const text = await Clipboard.getString();
      setter(text);
    } catch {
      Alert.alert('Error', 'Clipboard empty or inaccessible');
    }
  };

  const pickImage = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        includeBase64: false,
      },
      (response) => {
        if (response.didCancel) return;
        if (response.errorCode) {
          Alert.alert('Error', response.errorMessage || 'Unknown error');
          return;
        }
        if (response.assets && response.assets.length > 0) {
          const asset = response.assets[0];
          if (!asset.uri) {
            Alert.alert('Error', 'No URI returned');
            return;
          }
          setLocalImage(asset);
          setThumbnailUrl('');
        }
      }
    );
  };

  const sendBroadcast = async () => {
    const link = streamLink.trim();
    const thumb = localImage?.uri || thumbnailUrl.trim();

    if (!link) {
      Alert.alert('Missing Link', 'Stream link is required');
      return;
    }

    if (!thumb) {
      Alert.alert('Missing Thumbnail', 'Please provide a thumbnail URL or pick an image');
      return;
    }

    if (channels.length === 0) {
      Alert.alert('No Channels', 'Please add channels in the Groups tab first');
      return;
    }

    // Replace placeholder in template
    const finalMessage = MESSAGE_TEMPLATE.replace('{stream_link}', link);

    setLoading(true);
    let success = 0;
    let failed = 0;

    for (const channel of channels) {
      try {
        if (localImage?.uri) {
          // Send local image via multipart
          const formData = new FormData();
          formData.append('chat_id', channel);
          formData.append('caption', finalMessage);
          formData.append('parse_mode', 'HTML');
          formData.append('photo', {
            uri: Platform.OS === 'android' ? `file://${localImage.uri}` : localImage.uri,
            name: localImage.fileName || `thumbnail.jpg`,
            type: localImage.type || 'image/jpeg',
          });

          const res = await axios.post(
            `https://api.telegram.org/bot${YOUR_BOT_TOKEN}/sendPhoto`,
            formData,
            { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 45000 }
          );

          if (res.data.ok) success++;
          else throw new Error(res.data.description || 'Failed');
        } else {
          // Send thumbnail URL
          const res = await axios.post(
            `https://api.telegram.org/bot${YOUR_BOT_TOKEN}/sendPhoto`,
            {
              chat_id: channel,
              photo: thumb,
              caption: finalMessage,
              parse_mode: 'HTML',
            }
          );
          if (res.data.ok) success++;
        }

        await new Promise(r => setTimeout(r, 1000)); // 1 sec delay (faster)
      } catch (err) {
        console.error(`Failed for ${channel}:`, err);
        failed++;
      }
    }

    setLoading(false);

    // Reset form after broadcast
    setStreamLink('');
    setThumbnailUrl('');
    setLocalImage(null);

    Alert.alert(
      '📊 Broadcast Complete',
      `✅ Success: ${success}/${channels.length}\n❌ Failed: ${failed}\n\n` +
      (failed > 0 ? '💡 Check: Bot admin status, permissions, thumbnail URL' : '🎉 All messages sent successfully!')
    );
  };

  return (
    <ScrollView 
      style={styles.container} 
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={['#3498db']}
          tintColor="#3498db"
        />
      }
    ><SafeAreaView>
      <View style={styles.header}>
        <Text style={styles.title}>Cast Messages</Text>
        <Text style={styles.subtitle}>
          {fetchingChannels ? 'Loading channels...' : `${channels.length} channels active`}
        </Text>
      </View>
</SafeAreaView>
      <View style={styles.card}>
        <Text style={styles.label}> Stream Link</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={streamLink}
            onChangeText={setStreamLink}
            placeholder="https://youtube.com/live/..."
            placeholderTextColor="#999"
            keyboardType="url"
            autoCapitalize="none"
          />
         
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}> Thumbnail</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={[styles.input, localImage?.uri && styles.inputDisabled]}
            value={thumbnailUrl}
            onChangeText={setThumbnailUrl}
            placeholder="https://example.com/image.jpg"
            placeholderTextColor="#999"
            editable={!localImage?.uri}
            keyboardType="url"
            autoCapitalize="none"
          />
       
        </View>

        <TouchableOpacity style={styles.pickBtn} onPress={pickImage}>
          <Text style={styles.pickBtnText}>
            {localImage?.uri ? '✅ Image Selected' : '🖼️ Pick from Gallery'}
          </Text>
        </TouchableOpacity>

        {(localImage?.uri || thumbnailUrl) && (
          <Image
            source={{ uri: localImage?.uri || thumbnailUrl }}
            style={styles.preview}
            resizeMode="cover"
          />
        )}
      </View>

      <TouchableOpacity
        style={[styles.sendBtn, loading && styles.sendBtnDisabled]}
        onPress={sendBroadcast}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <Text style={styles.sendBtnText}> Send to All Channels</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6fa',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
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
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#34495e',
    marginBottom: 10,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#dfe6e9',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: '#2c3e50',
    backgroundColor: '#fff',
  },
  inputDisabled: {
    backgroundColor: '#f8f9fa',
    color: '#95a5a6',
  },
  pasteBtn: {
    marginLeft: 8,
    backgroundColor: '#3498db',
    width: 44,
    height: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pasteBtnText: {
    fontSize: 18,
  },
  pickBtn: {
    backgroundColor: '#27ae60',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  pickBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  preview: {
    width: '100%',
    height: 180,
    borderRadius: 8,
    marginTop: 12,
    backgroundColor: '#ecf0f1',
  },
  sendBtn: {
    backgroundColor: '#e74c3c',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#e74c3c',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  sendBtnDisabled: {
    opacity: 0.6,
  },
  sendBtnText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },
});