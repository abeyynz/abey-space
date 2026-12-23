import { Settings } from 'lucide-react';
import { ModulePage } from '@/components/module-page';
export default function SettingsPage(){return <ModulePage eyebrow="YOUR PREFERENCES" title="Settings" description="Personalize your little space. Account and privacy settings will be added before production use." icon={Settings} items={[{title:'Appearance',description:'The initial theme uses midnight, navy, charcoal, silver grey and soft pink.'},{title:'Privacy & account',description:'Authentication, password management, data export and privacy controls are planned before deployment.'}]}/>}
