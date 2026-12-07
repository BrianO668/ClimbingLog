'use client';

import Link from 'next/link';
import type { Climb } from '../data/climbs';
import {useState, useEffect} from 'react';
import { createClient } from '@/utils/supabase/client';
import {useRouter} from "next/navigation";

export default function ViewClimbsPage(){
    const [selID, setSelID] = useState<number | null>(null); //Says useState type is number or null
   //use state^ creates a function to change the first parameter//(null) sets starting value to null-> useState<type>(initialValue)
    //[variableName, functionThatChangesVariableName]
    //useState<this type is allowed when ^function is called>
    const [filterSent, setFilterSent] = useState<boolean | null>(null);
    const [search, setSearch] = useState<string>('');
    const [climbs, setClimbs] = useState<Climb[]>([]);
    const router = useRouter();

    //Async function to fetch climbs from the actual database
    useEffect(() => {
        async function fetchClimbs() {
            const supabase = createClient();

            const {data: climbs} = await supabase.from('Climbs').select('*').order('id');

            if (!climbs) {
                console.log("No climbs fetched");
            }
            else {
                console.log('Returned climbs:', climbs);
                console.log('Number of climbs:', climbs?.length);
                setClimbs(climbs ?? []); //set state to retrieved array. If null, set to empty array.
                console.log("Climbs fetched");
            }
        }

        fetchClimbs();
    }, [])//Empty dependency array. Run effect on mount and whenever the dependency changes (nothing to change)

    async function Logout(event: React.SubmitEvent<HTMLFormElement>){
        event.preventDefault()

        const supabase = createClient();
        const {error} = await supabase.auth.signOut({ scope: 'local' });
        if(error) {
            alert(error);
            return;
        }
        console.log('LOGGING OUT!');

        router.push('/');
    }

    let sentFilteredClimbs: Climb[] = [];
    for (let i = 0; i < climbs.length; i++){
        if ((filterSent === null || climbs[i].sent === filterSent)) {
                sentFilteredClimbs.push(climbs[i]);
        }
    }

    let doubleFilteredClimbs: Climb[] = [];
    for (let i = 0; i < sentFilteredClimbs.length; i++) {
        if (sentFilteredClimbs[i].location == null) {
            if (sentFilteredClimbs[i].grade.toString().toLowerCase().includes(search.toLowerCase()) ||
                sentFilteredClimbs[i].color.toLowerCase().includes(search.toLowerCase()) ||
                sentFilteredClimbs[i].style.toLowerCase().includes(search.toLowerCase())
            ) {
                doubleFilteredClimbs.push(sentFilteredClimbs[i]);
            }
        }

        else {
            if (sentFilteredClimbs[i].grade.toString().toLowerCase().includes(search.toLowerCase()) ||
                sentFilteredClimbs[i].color.toLowerCase().includes(search.toLowerCase()) ||
                sentFilteredClimbs[i].style.toLowerCase().includes(search.toLowerCase()) ||
                sentFilteredClimbs[i].location.toLowerCase().includes(search.toLowerCase())
            ) {
                doubleFilteredClimbs.push(sentFilteredClimbs[i]);
            }
        }

    }

    return(
        <div className={'bg-white'}>
            <header className={'flex h-14 items-center gap-4 border-b border-b-zinc-900 border-zinc-white px-4 sm:px-5'}>
                <button className={'w-fit px-1 h-8 bg-zinc-800 hover:bg-black rounded-full border-1' +
                    ' border-zinc-500 text-white hover:text-zinc-100'}>Climbs</button>
                <button className={'w-fit px-1 h-8 bg-zinc-750 hover:bg-zinc-700 rounded-full text-black' +
                    ' border-1 border-zinc-500 hover:text-zinc-100 whitespace-nowrap'}
                onClick={() => {
                    if (filterSent === null) {setFilterSent(true); setSelID(null);}
                    else if (filterSent === true) {setFilterSent(false); setSelID(null);}
                    else {setFilterSent(null); setSelID(null);}
                }}>{filterSent === null ? "Filter: All" : filterSent === true ? "Filter: Sent" : "Filter: Unsent"}</button>
                <input id={'search'} name={'search'} placeholder={'search...'} className={'placeholder:text-zinc-600 border-1 ' +
                    'border-zinc-500 rounded-full px-1 h-8 max-w-1/2 min-w-1/8 text-zinc-900 text-center pr-8'}
                onChange={(eventChange) => setSearch(eventChange.target.value)}></input>
                <form onSubmit={Logout} className={'ml-auto'}>
                    <button className={'w-fit px-1 h-8 rounded-full bg-zinc-750 hover:bg-zinc-700 text-black ' +
                        ' hover:text-zinc-100 border border-zinc-500 ml-auto'}>
                            Logout
                    </button>
                </form>
            </header>
            <main className={'bg-white flex flex-col min-h-screen'}>
                <div className={'flex flex-col'}>
                    <table className={'w-full table-fixed border-collapse'}>
                        <thead>
                            <tr className={'border border-zinc-800 bg-black text-zinc-100 text-sm'}>
                                <th>ID</th>
                                <th>Grade</th>
                                <th>Color</th>
                                <th>Attempts</th>
                                <th>Sent</th>
                                <th>Style</th>
                                <th>Intensity</th>
                                <th>Location</th>
                            </tr>
                        </thead>
                        <tbody className={'text-center'}>
                            {doubleFilteredClimbs.map(climb => showClimbs(climb, selID, setSelID))//Map iterates through every item
                                            //So for every item, do this thing/pass it into with this name => showCLimbs()
                                //map also effectively returns an array from the results of the function
                            }
                        </tbody>
                    </table>
                </div>
                <div className={'flex flex-col p-6 gap-y-2 justify-end'}>
                    <Link href={'/addclimb'} className={'flex flex-col'}>
                        <button className={'h-8 rounded-full bg-blue-800 text-zinc-100 hover:bg-blue-900'}>Add</button>
                    </Link>
                    <Link href={selID === null ? '/viewclimbs' : `/editclimbs/${selID}`} className={'flex flex-col'}>
                        <button className={'h-8 rounded-full bg-zinc-900 text-zinc-100 hover:bg-black ' +
                            'hover:text-zinc-300'}
                        onClick={(event) => {if (selID ===null) {
                                                event.preventDefault();
                                                alert("Please select a climb first")
                                            }
                                        }
                                    }>Edit
                        </button>
                    </Link>
                    <button onClick={() => {if (selID === null) {
                                alert("Please select a climb first");
                                return;
                            }
                                deleteClimb(selID, setSelID)}}
                        className={'h-8 rounded-full bg-red-600 text-zinc-100 hover:bg-red-700'}>Delete</button>
                </div>
            </main>
        </div>
    )
}

function showClimbs(climb: Climb, selID: number | null, setSelID: (id: number) => void){
                                                    //setSelID(parameter: type) returns => void
                                                    //TypeScript needs to know parameters/returns of passed functions
    return (
        <tr key={climb.id} onClick={() => setSelID(climb.id)//React needs keys for rendering lists/differentiating
            //Arrow function says (parameter or lack thereof) do this => setSelID(climb.ID). It's a function wrapper
            //onClick is React event handler
            //Cannot pass setSelID directly into onClick, or it will run each time a row is created
        }
            className={selID === climb.id ? 'border-2 border-blue-950 text-zinc-900 text-sm bg-blue-400' :
            'border text-zinc-900 text-sm odd:bg-zinc-300 even:bg-zinc-100'}>
            <td>{climb.id}</td>
            <td>{climb.grade}</td>
            <td>{climb.color}</td>
            <td>{climb.attempts}</td>
            <td>{climb.sent ? "Yes" : "No"}</td>
            <td>{climb.style}</td>
            <td>{climb.intensity}</td>
            <td>{climb.location}</td>
        </tr>
    );
}

async function deleteClimb(selID: number | null, setSelID: (id: number | null) => void){
    if (selID === null) {console.log("null"); return;}

    const supabase = createClient(); //Connect
    console.log("connected");
    const {error} = await supabase.from('Climbs').delete().eq('id', selID);
    console.log("deletion occured");
    //Delete query
    if (error) {
        console.log(error);
        return;
    }
    setSelID(null); //Reset the usestate
    console.log("selID state reset");
    window.location.reload(); //Refresh page
}