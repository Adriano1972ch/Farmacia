import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
  Alert,
} from 'react-native';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ercdrawjwrkrabbljorc.supabase.co';

const supabaseKey =
  'sb_publishable_yBwdLdUD8-qWYUztwwR1cQ_QEv2rkU5';

const supabase = createClient(supabaseUrl, supabaseKey);

const emailTest = 'adriano@donateo.com';

/*
  QUI METTI LA PASSWORD CHE VUOI PROVARE
*/
const passwordTest = '$Ady1972ch';

export default function HomeScreen() {
  const [titolo, setTitolo] = useState('');
  const [descrizione, setDescrizione] = useState('');
  const [requests, setRequests] = useState<any[]>([]);
  const [messaggio, setMessaggio] = useState('');

  async function login() {
    const { error } = await supabase.auth.signInWithPassword({
      email: emailTest,
      password: passwordTest,
    });

    if (error) {
      console.log('LOGIN ERROR:', error);
      setMessaggio('Errore login');
      return null;
    }

    const { data } = await supabase.auth.getUser();

    return data.user;
  }

  async function caricaRichieste() {
    const user = await login();

    if (!user) return;

    const { data, error } = await supabase
      .from('requests')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    console.log('REQUESTS DATA:', data);
    console.log('REQUESTS ERROR:', error);

    if (error) {
      setMessaggio('Errore caricamento richieste');
      return;
    }

    setRequests(data || []);
    setMessaggio('Richieste caricate');
  }

  async function inviaRichiesta() {
    if (!titolo.trim()) {
      Alert.alert('Attenzione', 'Inserisci un titolo');
      return;
    }

    const user = await login();

    if (!user) return;

    setMessaggio('Invio in corso...');

    const { data, error } = await supabase
      .from('requests')
      .insert([
        {
          user_id: user.id,
          titolo: titolo.trim(),
          descrizione: descrizione.trim(),
          stato: 'Ricevuta',
          stato_default: 'Ricevuta',
        },
      ])
      .select();

    console.log('INSERT DATA:', data);
    console.log('INSERT ERROR:', error);

    if (error) {
      Alert.alert('Errore', error.message);
      setMessaggio('Errore invio richiesta');
      return;
    }

    setTitolo('');
    setDescrizione('');

    setMessaggio('Richiesta inviata ✅');

    await caricaRichieste();
  }

  useEffect(() => {
    caricaRichieste();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Farmabeauty</Text>

      <TextInput
        style={styles.input}
        placeholder="Titolo richiesta"
        value={titolo}
        onChangeText={setTitolo}
      />

      <TextInput
        style={styles.input}
        placeholder="Descrizione"
        value={descrizione}
        onChangeText={setDescrizione}
      />

      <Pressable
        style={styles.button}
        onPress={inviaRichiesta}
      >
        <Text style={styles.buttonText}>
          Invia richiesta
        </Text>
      </Pressable>

      <Text style={styles.message}>
        {messaggio}
      </Text>

      <FlatList
        data={requests}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {item.titolo}
            </Text>

            <Text>
              {item.descrizione}
            </Text>

            <Text>
              Stato: {item.stato}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    paddingTop: 60,
    backgroundColor: '#ffffff',
  },

  title: {
    fontSize: 34,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  input: {
    borderWidth: 1,
    borderColor: '#cccccc',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },

  button: {
    backgroundColor: '#111111',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 15,
  },

  buttonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 18,
  },

  message: {
    marginBottom: 15,
  },

  card: {
    borderWidth: 1,
    borderColor: '#dddddd',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },

  cardTitle: {
    fontWeight: 'bold',
    fontSize: 18,
    marginBottom: 4,
  },
});