import type {Metadata} from 'next';
import {Site} from '../site';

export const dynamic='force-static';
export const metadata:Metadata={title:'Moving Image · FUTURO',description:'Films, commercials and music videos by Futuro.'};

export default function Page(){return <Site section="moving-image"/>;}
