import { BookHeart } from 'lucide-react';
import { ModulePage } from '@/components/module-page';
export default function JournalPage(){return <ModulePage eyebrow="WORDS & MOMENTS" title="My Journaling" description="A quiet place to write about your day, collect memories and make sense of your thoughts." icon={BookHeart} items={[{title:'Daily entries',description:'Write entries with a title, date, mood and rich text content.'},{title:'Journal calendar',description:'Browse entries by date and revisit moments from previous days.'}]}/>}
