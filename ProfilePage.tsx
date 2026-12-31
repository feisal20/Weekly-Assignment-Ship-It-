import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';
import { communities } from '../data';
import { apiFetch } from '../api';
import { getEnabledModules } from '../modules';
type Completion={id:string;skill:string;courseId:string;completedAt:string};
export function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [name,setName]=useState(user?.name??''); const [bio,setBio]=useState(user?.bio??''); const [location,setLocation]=useState(user?.location??''); const [skills,setSkills]=useState((user?.skills??[]).join(', '));
  const [verifiedSkills,setVerifiedSkills]=useState<Completion[]>([]); const [message,setMessage]=useState(''); const [error,setError]=useState('');
  const learningEnabled=getEnabledModules().some(module=>module.id==='learning');
  useEffect(()=>{setName(user?.name??'');setBio(user?.bio??'');setLocation(user?.location??'');setSkills((user?.skills??[]).join(', '));},[user]);
  useEffect(()=>{let active=true;if(user&&learningEnabled){apiFetch<{items:Completion[]}>(`/api/learning/users/${user.id}/completions`).then(result=>{if(active)setVerifiedSkills(result.items)}).catch(()=>{if(active)setVerifiedSkills([])});}return()=>{active=false};},[user,learningEnabled]);
  if (!user) return null;
  async function submit(event:FormEvent) { event.preventDefault(); setMessage(''); setError(''); try { await updateProfile({ name:name.trim(), bio:bio.trim(), location:location.trim(), skills:skills.split(',').map(item=>item.trim()).filter(Boolean) }); setMessage('Your profile has been saved.'); } catch (err) { setError(err instanceof Error ? err.message : 'Could not save profile.'); } }
  const joined = communities.filter((community) => user.joinedCommunityIds.includes(community.id));
  return <section className="profile-page"><span className="eyebrow">YOUR ACCOUNT</span><h1>Your profile</h1><p className="page-intro">Tell your communities a little about yourself. Completed Learning courses appear below as verified skills.</p><div className="profile-layout"><div><form className="profile-form" onSubmit={submit}><label>Full name<input required value={name} onChange={(e) => setName(e.target.value)} /></label><label>Email address<input value={user.email} disabled /></label><label>Location<input placeholder="City, country" value={location} onChange={(e) => setLocation(e.target.value)} /></label><label>About you<textarea rows={5} maxLength={400} placeholder="A few words about yourself…" value={bio} onChange={(e) => setBio(e.target.value)} /></label><label>Skills you add yourself<input value={skills} onChange={e=>setSkills(e.target.value)} placeholder="Design, facilitation, writing" /></label>{message && <p className="form-success" role="status">{message}</p>}{error && <p className="form-error" role="alert">{error}</p>}<button className="primary-button">Save changes</button></form><aside className="joined-panel" style={{marginTop:18}}><h2>Verified skills</h2>{verifiedSkills.length?verifiedSkills.map(item=><p key={item.id}>✓ {item.skill} <small>· completed {new Date(item.completedAt).toLocaleDateString()}</small></p>):<p>Complete a course in <Link to="/learning">Learning</Link> to earn a verified skill.</p>}</aside></div><aside className="joined-panel"><h2>Communities joined</h2>{joined.length ? joined.map((community) => <Link key={community.id} to={`/communities/${community.id}`}>{community.name}</Link>) : <p>You haven't joined any communities yet. <Link to="/communities">Explore the directory</Link>.</p>}</aside></div></section>;
}
