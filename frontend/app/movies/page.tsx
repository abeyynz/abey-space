import { Clapperboard } from 'lucide-react';
import { ModulePage } from '@/components/module-page';
export default function MoviesPage(){return <ModulePage eyebrow="HOBBIES / ON SCREEN" title="Movies & Series" description="A personal watchlist for films and series you want to watch, are watching or have finished." icon={Clapperboard} items={[{title:'Want to watch',description:'Save titles for later with genre, release year and poster.'},{title:'Watching & watched',description:'Track your current season and episode, completion date, personal rating and review.'}]}/>}
