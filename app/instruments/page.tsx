import type {Metadata} from 'next';
import {Site} from '../site';

export const dynamic='force-static';
export const metadata:Metadata={title:'Instruments · FUTURO',description:'Software by Futuro: The World, The Universe and SuperModal.'};

export default function Page(){return <Site section="instruments"/>;}
