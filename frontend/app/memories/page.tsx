import { Image } from 'lucide-react';
import { ModulePage } from '@/components/module-page';
export default function MemoriesPage(){return <ModulePage eyebrow="LITTLE THINGS, BIG MEMORIES" title="My Memories" description="Keep photos and stories from moments you want to remember." icon={Image} items={[{title:'Memory collection',description:'Save a title, caption, photo, location and date for meaningful moments.'},{title:'Timeline',description:'Revisit your memories in chronological order.'}]}/>}
