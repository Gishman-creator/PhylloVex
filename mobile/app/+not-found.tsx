import { Page } from '@/components/bits';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { router } from 'expo-router';

export default function NotFound() {
  return <Page title="Page not found" back={() => router.replace('/home')}><Text>This page doesn’t exist.</Text><Button onPress={() => router.replace('/home')}><Text>Go home</Text></Button></Page>;
}
