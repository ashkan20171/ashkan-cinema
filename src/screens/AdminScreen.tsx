import React,{useMemo,useState} from 'react';
import {Alert,Pressable,ScrollView,StyleSheet,Text,TextInput,View} from 'react-native';
import {colors} from '../theme/colors';
import {useCatalog} from '../store/catalog';
import type {Movie} from '../types/movie';
import type {Episode,StreamSource,SubtitleTrack} from '../types/catalog';

type Draft={title:string;year:string;genre:string;rating:string;duration:string;synopsis:string;poster:string};
const emptyDraft:Draft={title:'',year:String(new Date().getFullYear()),genre:'درام',rating:'7.5',duration:'۱ ساعت و ۳۰ دقیقه',synopsis:'',poster:'local:custom'};
export function AdminScreen(){
 const movies=useCatalog(s=>s.movies),series=useCatalog(s=>s.series);
 const saveMovie=useCatalog(s=>s.saveMovie),deleteMovie=useCatalog(s=>s.deleteMovie);
 const deleteSeries=useCatalog(s=>s.deleteSeries),resetCatalog=useCatalog(s=>s.resetCatalog);
 const updateSeries=useCatalog(s=>s.updateSeries);
 const [draft,setDraft]=useState<Draft>(emptyDraft);
 const [editingId,setEditingId]=useState<string|null>(null);
 const [section,setSection]=useState<'movies'|'series'|'episodes'>('movies');
 const [selectedSeriesId,setSelectedSeriesId]=useState(series[0]?.id??'');
 const [selectedSeasonId,setSelectedSeasonId]=useState(series[0]?.seasons[0]?.id??'');
 const [episodeForm,setEpisodeForm]=useState(false);
 const [episodeDraft,setEpisodeDraft]=useState({number:'1',title:'',duration:'۴۵ دقیقه',synopsis:'',url:'',quality:'720p' as '480p'|'720p'|'1080p',format:'mp4' as 'mp4'|'hls',subtitleUrl:'',subtitleLanguage:'fa' as 'fa'|'en',subtitleFormat:'vtt' as 'vtt'|'srt'});
 const selectedSeries=series.find(item=>item.id===selectedSeriesId)??series[0];
 const selectedSeason=selectedSeries?.seasons.find(item=>item.id===selectedSeasonId)??selectedSeries?.seasons[0];
 const [formOpen,setFormOpen]=useState(false);
 const update=(key:keyof Draft,value:string)=>setDraft(current=>({...current,[key]:value}));
 const updateEpisode=(key:keyof typeof episodeDraft,value:string)=>setEpisodeDraft(current=>({...current,[key]:value} as typeof current));
 const stats=useMemo(()=>({movieCount:movies.length,seriesCount:series.length}),[movies.length,series.length]);

 const startNew=()=>{setEditingId(null);setDraft(emptyDraft);setFormOpen(true);};
 const startEdit=(movie:Movie)=>{
  setEditingId(movie.id);
  setDraft({title:movie.title,year:String(movie.year),genre:movie.genre,rating:movie.rating,duration:movie.duration,synopsis:movie.synopsis,poster:movie.poster});
  setFormOpen(true);
 };
 const submit=()=>{
  const year=Number(draft.year),rating=Number(draft.rating);
  if(!draft.title.trim()||!draft.genre.trim()||!draft.synopsis.trim()){Alert.alert('اطلاعات ناقص','عنوان، ژانر و خلاصه داستان الزامی هستند.');return;}
  if(!Number.isInteger(year)||year<1888||year>2100){Alert.alert('سال نامعتبر','سال انتشار را بین ۱۸۸۸ تا ۲۱۰۰ وارد کن.');return;}
  if(!Number.isFinite(rating)||rating<0||rating>10){Alert.alert('امتیاز نامعتبر','امتیاز باید بین صفر تا ۱۰ باشد.');return;}
  const id=editingId??`custom-${Date.now()}`;
  saveMovie({id,title:draft.title.trim(),year,rating:rating.toFixed(1),genre:draft.genre.trim(),duration:draft.duration.trim()||'نامشخص',synopsis:draft.synopsis.trim(),poster:draft.poster.trim()||'local:custom',backdrop:draft.poster.trim()||'local:custom'});
  setFormOpen(false);setEditingId(null);setDraft(emptyDraft);
  Alert.alert('ذخیره شد','اطلاعات فیلم در کاتالوگ محلی برنامه ذخیره شد.');
 };
 const confirmDeleteMovie=(id:string,title:string)=>Alert.alert('حذف فیلم',`«${title}» از کاتالوگ حذف شود؟`,[{text:'انصراف',style:'cancel'},{text:'حذف',style:'destructive',onPress:()=>deleteMovie(id)}]);
 const confirmDeleteSeries=(id:string,title:string)=>Alert.alert('حذف سریال',`«${title}» از کاتالوگ حذف شود؟`,[{text:'انصراف',style:'cancel'},{text:'حذف',style:'destructive',onPress:()=>deleteSeries(id)}]);
 const addSeason=()=>{
  if(!selectedSeries){Alert.alert('سریالی وجود ندارد','ابتدا یک سریال در کاتالوگ داشته باش.');return;}
  const nextNumber=Math.max(0,...selectedSeries.seasons.map(x=>x.number))+1;
  const newId=`${selectedSeries.id}-season-${Date.now()}`;
  updateSeries(selectedSeries.id,item=>({...item,seasons:[...item.seasons,{id:newId,number:nextNumber,episodes:[]}]}));
  setSelectedSeasonId(newId);
  Alert.alert('فصل اضافه شد',`فصل ${nextNumber} ایجاد شد.`);
 };
 const saveEpisode=()=>{
  if(!selectedSeries||!selectedSeason){Alert.alert('انتخاب لازم است','ابتدا سریال و فصل را انتخاب کن.');return;}
  const number=Number(episodeDraft.number);
  if(!Number.isInteger(number)||number<1||!episodeDraft.title.trim()){Alert.alert('اطلاعات ناقص','شماره قسمت معتبر و عنوان قسمت الزامی است.');return;}
  if(episodeDraft.url.trim()&&!/^https?:\/\//i.test(episodeDraft.url.trim())){Alert.alert('آدرس نامعتبر','آدرس استریم باید با http:// یا https:// شروع شود.');return;}
  if(episodeDraft.subtitleUrl.trim()&&!/^https?:\/\//i.test(episodeDraft.subtitleUrl.trim())){Alert.alert('آدرس زیرنویس نامعتبر','آدرس زیرنویس باید با http:// یا https:// شروع شود.');return;}
  const sources:StreamSource[]=episodeDraft.url.trim()?[{quality:episodeDraft.quality,url:episodeDraft.url.trim(),format:episodeDraft.format}]:[];
  const subtitles:SubtitleTrack[]=episodeDraft.subtitleUrl.trim()?[{language:episodeDraft.subtitleLanguage,label:episodeDraft.subtitleLanguage==='fa'?'فارسی':'English',url:episodeDraft.subtitleUrl.trim(),format:episodeDraft.subtitleFormat}]:[];
  const episode:Episode={id:`${selectedSeries.id}-${selectedSeason.id}-ep-${Date.now()}`,number,title:episodeDraft.title.trim(),duration:episodeDraft.duration.trim()||'نامشخص',synopsis:episodeDraft.synopsis.trim(),sources,subtitles};
  updateSeries(selectedSeries.id,item=>({...item,seasons:item.seasons.map(season=>season.id===selectedSeason.id?{...season,episodes:[...season.episodes.filter(ep=>ep.number!==number),episode].sort((a,b)=>a.number-b.number)}:season)}));
  setEpisodeForm(false);setEpisodeDraft({number:String(number+1),title:'',duration:'۴۵ دقیقه',synopsis:'',url:'',quality:'720p',format:'mp4',subtitleUrl:'',subtitleLanguage:'fa',subtitleFormat:'vtt'});
  Alert.alert('قسمت ذخیره شد','اطلاعات قسمت و منابع واردشده در کاتالوگ محلی ذخیره شدند.');
 };
 const removeEpisode=(episodeId:string)=>{
  if(!selectedSeries||!selectedSeason)return;
  Alert.alert('حذف قسمت','این قسمت از فصل حذف شود؟',[{text:'انصراف',style:'cancel'},{text:'حذف',style:'destructive',onPress:()=>updateSeries(selectedSeries.id,item=>({...item,seasons:item.seasons.map(season=>season.id===selectedSeason.id?{...season,episodes:season.episodes.filter(ep=>ep.id!==episodeId)}:season)}))}]);
 };

 return <ScrollView style={s.root} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
  <View style={s.header}><Text style={s.eyebrow}>ASHKAN CINEMA • CONTROL CENTER</Text><Text style={s.title}>پنل مدیریت محتوا</Text><Text style={s.subtitle}>مدیریت کاتالوگ محتوای برنامه روی همین دستگاه</Text></View>
  <View style={s.stats}>
   <View style={s.stat}><Text style={s.statValue}>{stats.movieCount}</Text><Text style={s.statLabel}>فیلم</Text></View>
   <View style={s.stat}><Text style={s.statValue}>{stats.seriesCount}</Text><Text style={s.statLabel}>سریال</Text></View>
   <View style={s.stat}><Text style={s.statValue}>{movies.length+series.length}</Text><Text style={s.statLabel}>مجموع آثار</Text></View>
  </View>
  <View style={s.tabs}>
   <Pressable onPress={()=>{setSection('movies');setFormOpen(false);setEpisodeForm(false);}} style={[s.tab,section==='movies'&&s.tabActive]}><Text style={[s.tabText,section==='movies'&&s.tabTextActive]}>فیلم‌ها</Text></Pressable>
   <Pressable onPress={()=>{setSection('series');setFormOpen(false);setEpisodeForm(false);}} style={[s.tab,section==='series'&&s.tabActive]}><Text style={[s.tabText,section==='series'&&s.tabTextActive]}>سریال‌ها</Text></Pressable>
   <Pressable onPress={()=>{setSection('episodes');setFormOpen(false);}} style={[s.tab,section==='episodes'&&s.tabActive]}><Text style={[s.tabText,section==='episodes'&&s.tabTextActive]}>قسمت‌ها</Text></Pressable>
  </View>
  {section==='movies'?<>
   <View style={s.actionRow}><Text style={s.sectionTitle}>فهرست فیلم‌ها</Text><Pressable onPress={startNew} style={s.addButton}><Text style={s.addText}>＋ افزودن فیلم</Text></Pressable></View>
   {formOpen&&<View style={s.form}>
    <Text style={s.formTitle}>{editingId?'ویرایش فیلم':'افزودن فیلم جدید'}</Text>
    <Field label="عنوان فیلم" value={draft.title} onChangeText={(v:string)=>update('title',v)} placeholder="عنوان"/>
    <View style={s.twoCol}><View style={{flex:1}}><Field label="سال انتشار" value={draft.year} onChangeText={(v:string)=>update('year',v)} keyboardType="numeric"/></View><View style={{flex:1}}><Field label="امتیاز (از ۱۰)" value={draft.rating} onChangeText={(v:string)=>update('rating',v)} keyboardType="decimal-pad"/></View></View>
    <View style={s.twoCol}><View style={{flex:1}}><Field label="ژانر" value={draft.genre} onChangeText={(v:string)=>update('genre',v)}/></View><View style={{flex:1}}><Field label="مدت زمان" value={draft.duration} onChangeText={(v:string)=>update('duration',v)}/></View></View>
    <Field label="شناسه تصویر محلی یا آدرس تصویر" value={draft.poster} onChangeText={(v:string)=>update('poster',v)} placeholder="local:custom"/>
    <Field label="خلاصه داستان" value={draft.synopsis} onChangeText={(v:string)=>update('synopsis',v)} multiline/>
    <View style={s.formActions}><Pressable onPress={()=>setFormOpen(false)} style={s.cancel}><Text style={s.cancelText}>انصراف</Text></Pressable><Pressable onPress={submit} style={s.save}><Text style={s.saveText}>ذخیره فیلم</Text></Pressable></View>
   </View>}
   {movies.map(movie=><View key={movie.id} style={s.item}>
    <View style={s.itemInfo}><Text style={s.itemTitle}>{movie.title}</Text><Text style={s.itemMeta}>{movie.year} • {movie.genre} • ★ {movie.rating}</Text></View>
    <Pressable onPress={()=>startEdit(movie)} style={s.iconButton}><Text style={s.editText}>ویرایش</Text></Pressable>
    <Pressable onPress={()=>confirmDeleteMovie(movie.id,movie.title)} style={s.deleteButton}><Text style={s.deleteText}>حذف</Text></Pressable>
   </View>)}
  </>:section==='series'?<>
   <Text style={s.sectionTitle}>فهرست سریال‌ها</Text>
   <Text style={s.hint}>در این نسخه امکان مرور و حذف سریال‌های نمونه وجود دارد. فرم مدیریت کامل فصل و قسمت در توسعه بعدی اضافه می‌شود.</Text>
   {series.map(item=><View key={item.id} style={s.item}>
    <View style={s.itemInfo}><Text style={s.itemTitle}>{item.title}</Text><Text style={s.itemMeta}>{item.year} • {item.seasons.length} فصل • {item.seasons.reduce((n,x)=>n+x.episodes.length,0)} قسمت</Text></View>
    <Pressable onPress={()=>confirmDeleteSeries(item.id,item.title)} style={s.deleteButton}><Text style={s.deleteText}>حذف</Text></Pressable>
   </View>)}
  </>:<>
   <Text style={s.sectionTitle}>مدیریت فصل و قسمت</Text>
   <Text style={s.hint}>سریال و فصل را انتخاب کن؛ سپس قسمت و در صورت داشتن مجوز، نشانی استریم و زیرنویس را ثبت کن.</Text>
   {series.length===0?<Text style={s.hint}>ابتدا یک سریال به کاتالوگ اضافه کن.</Text>:<>
    <Text style={s.fieldLabel}>انتخاب سریال</Text>
    <View style={s.choiceRow}>{series.map(item=><Pressable key={item.id} onPress={()=>{setSelectedSeriesId(item.id);setSelectedSeasonId(item.seasons[0]?.id??'');setEpisodeForm(false);}} style={[s.choice,selectedSeries?.id===item.id&&s.choiceActive]}><Text style={[s.choiceText,selectedSeries?.id===item.id&&s.choiceTextActive]}>{item.title}</Text></Pressable>)}</View>
    <View style={s.actionRow}><Text style={s.fieldLabel}>فصل انتخاب‌شده</Text><Pressable onPress={addSeason} style={s.addButton}><Text style={s.addText}>＋ افزودن فصل</Text></Pressable></View>
    <View style={s.choiceRow}>{selectedSeries?.seasons.map(season=><Pressable key={season.id} onPress={()=>{setSelectedSeasonId(season.id);setEpisodeForm(false);}} style={[s.choice,selectedSeason?.id===season.id&&s.choiceActive]}><Text style={[s.choiceText,selectedSeason?.id===season.id&&s.choiceTextActive]}>فصل {season.number}</Text></Pressable>)}</View>
    {selectedSeason&&<View style={s.actionRow}><Text style={s.sectionTitle}>قسمت‌های فصل</Text><Pressable onPress={()=>setEpisodeForm(value=>!value)} style={s.addButton}><Text style={s.addText}>＋ افزودن قسمت</Text></Pressable></View>}
    {episodeForm&&selectedSeason&&<View style={s.form}>
     <Text style={s.formTitle}>اطلاعات قسمت</Text>
     <View style={s.twoCol}><View style={{flex:1}}><Field label="شماره قسمت" value={episodeDraft.number} onChangeText={(v:string)=>updateEpisode('number',v)} keyboardType="numeric"/></View><View style={{flex:2}}><Field label="عنوان قسمت" value={episodeDraft.title} onChangeText={(v:string)=>updateEpisode('title',v)}/></View></View>
     <Field label="مدت زمان" value={episodeDraft.duration} onChangeText={(v:string)=>updateEpisode('duration',v)}/>
     <Field label="خلاصه داستان" value={episodeDraft.synopsis} onChangeText={(v:string)=>updateEpisode('synopsis',v)} multiline/>
     <Text style={s.formTitle}>منبع پخش (اختیاری)</Text>
     <Field label="آدرس استریم مجاز (HTTPS)" value={episodeDraft.url} onChangeText={(v:string)=>updateEpisode('url',v)} placeholder="https://example.com/video.m3u8" autoCapitalize="none"/>
     <View style={s.choiceRow}>{(['480p','720p','1080p'] as const).map(q=><Pressable key={q} onPress={()=>updateEpisode('quality',q)} style={[s.choice,episodeDraft.quality===q&&s.choiceActive]}><Text style={[s.choiceText,episodeDraft.quality===q&&s.choiceTextActive]}>{q}</Text></Pressable>)}</View>
     <View style={s.choiceRow}>{(['mp4','hls'] as const).map(f=><Pressable key={f} onPress={()=>updateEpisode('format',f)} style={[s.choice,episodeDraft.format===f&&s.choiceActive]}><Text style={[s.choiceText,episodeDraft.format===f&&s.choiceTextActive]}>{f.toUpperCase()}</Text></Pressable>)}</View>
     <Text style={[s.formTitle,{marginTop:16}]}>زیرنویس (اختیاری)</Text>
     <Field label="آدرس فایل زیرنویس" value={episodeDraft.subtitleUrl} onChangeText={(v:string)=>updateEpisode('subtitleUrl',v)} placeholder="https://example.com/subtitle.vtt" autoCapitalize="none"/>
     <View style={s.choiceRow}>{(['fa','en'] as const).map(lang=><Pressable key={lang} onPress={()=>updateEpisode('subtitleLanguage',lang)} style={[s.choice,episodeDraft.subtitleLanguage===lang&&s.choiceActive]}><Text style={[s.choiceText,episodeDraft.subtitleLanguage===lang&&s.choiceActive&&s.choiceTextActive]}>{lang==='fa'?'فارسی':'English'}</Text></Pressable>)}</View>
     <View style={s.choiceRow}>{(['vtt','srt'] as const).map(fmt=><Pressable key={fmt} onPress={()=>updateEpisode('subtitleFormat',fmt)} style={[s.choice,episodeDraft.subtitleFormat===fmt&&s.choiceActive]}><Text style={[s.choiceText,episodeDraft.subtitleFormat===fmt&&s.choiceTextActive]}>{fmt.toUpperCase()}</Text></Pressable>)}</View>
     <View style={s.formActions}><Pressable onPress={()=>setEpisodeForm(false)} style={s.cancel}><Text style={s.cancelText}>انصراف</Text></Pressable><Pressable onPress={saveEpisode} style={s.save}><Text style={s.saveText}>ذخیره قسمت</Text></Pressable></View>
    </View>}
    {selectedSeason?.episodes.map(ep=><View key={ep.id} style={s.item}>
     <View style={s.itemInfo}><Text style={s.itemTitle}>{ep.number}. {ep.title}</Text><Text style={s.itemMeta}>{ep.duration} • {ep.sources.length} منبع • {ep.subtitles.length} زیرنویس</Text></View>
     <Pressable onPress={()=>removeEpisode(ep.id)} style={s.deleteButton}><Text style={s.deleteText}>حذف</Text></Pressable>
    </View>)}
   </>}
  </>}
  <Pressable onPress={()=>Alert.alert('بازنشانی کاتالوگ','همه تغییرات محلی کاتالوگ پاک و داده‌های نمونه بازیابی شوند؟',[{text:'انصراف',style:'cancel'},{text:'بازنشانی',style:'destructive',onPress:resetCatalog}])} style={s.reset}><Text style={s.resetText}>بازگردانی کاتالوگ نمونه</Text></Pressable>
  <View style={s.warning}><Text style={s.warningText}>محدودیت نسخه فعلی: این پنل محلی و نمایشی است؛ نقش مدیر، سرور، بارگذاری واقعی فایل و همگام‌سازی کاربران هنوز پیاده‌سازی نشده‌اند.</Text></View>
 </ScrollView>;
}
function Field({label,...props}:any){return <View style={s.field}><Text style={s.fieldLabel}>{label}</Text><TextInput {...props} placeholderTextColor={colors.muted} style={[s.input,props.multiline&&s.multiline]}/></View>}
const s=StyleSheet.create({
 root:{flex:1,backgroundColor:colors.background},content:{padding:18,paddingBottom:40},header:{marginBottom:18},eyebrow:{color:colors.accent,fontSize:9,fontWeight:'900',letterSpacing:1.2},title:{color:colors.text,fontSize:24,fontWeight:'900',marginTop:8},subtitle:{color:colors.muted,fontSize:11,marginTop:6},
 stats:{flexDirection:'row',gap:9,marginBottom:20},stat:{flex:1,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.border,borderRadius:13,padding:13,alignItems:'center'},statValue:{color:colors.accent,fontSize:21,fontWeight:'900'},statLabel:{color:colors.muted,fontSize:10,marginTop:3},
 tabs:{flexDirection:'row',backgroundColor:colors.surface,borderRadius:12,padding:4,marginBottom:18},tab:{flex:1,padding:10,alignItems:'center',borderRadius:9},tabActive:{backgroundColor:colors.accentSoft},tabText:{color:colors.muted,fontSize:12,fontWeight:'700'},tabTextActive:{color:colors.accent},
 actionRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:12},sectionTitle:{color:colors.text,fontSize:16,fontWeight:'900',marginBottom:12},addButton:{backgroundColor:colors.accent,borderRadius:9,paddingHorizontal:12,paddingVertical:9},addText:{color:'#17120A',fontSize:11,fontWeight:'900'},
 form:{backgroundColor:colors.surface,borderWidth:1,borderColor:colors.accent,borderRadius:14,padding:14,marginBottom:16},formTitle:{color:colors.text,fontSize:15,fontWeight:'900'},field:{marginTop:11},fieldLabel:{color:colors.muted,fontSize:10,marginBottom:6},input:{backgroundColor:colors.background,borderWidth:1,borderColor:colors.border,borderRadius:9,paddingHorizontal:11,paddingVertical:10,color:colors.text,textAlign:'right',fontSize:12},multiline:{minHeight:76,textAlignVertical:'top'},twoCol:{flexDirection:'row',gap:10},formActions:{flexDirection:'row',justifyContent:'flex-end',gap:9,marginTop:16},cancel:{paddingHorizontal:16,paddingVertical:11,borderRadius:9,borderWidth:1,borderColor:colors.border},cancelText:{color:colors.muted,fontSize:11},save:{paddingHorizontal:18,paddingVertical:11,borderRadius:9,backgroundColor:colors.accent},saveText:{color:'#17120A',fontSize:11,fontWeight:'900'},
 item:{flexDirection:'row',alignItems:'center',gap:8,padding:12,backgroundColor:colors.surface,borderRadius:12,borderWidth:1,borderColor:colors.border,marginBottom:9},itemInfo:{flex:1},itemTitle:{color:colors.text,fontSize:12,fontWeight:'800'},itemMeta:{color:colors.muted,fontSize:9,marginTop:5},iconButton:{paddingHorizontal:10,paddingVertical:8,borderRadius:8,backgroundColor:colors.accentSoft},editText:{color:colors.accent,fontSize:10,fontWeight:'800'},deleteButton:{paddingHorizontal:10,paddingVertical:8,borderRadius:8,backgroundColor:'#3B2028'},deleteText:{color:'#E58B91',fontSize:10,fontWeight:'800'},
 choiceRow:{flexDirection:'row',flexWrap:'wrap',gap:8,marginTop:9,marginBottom:12},choice:{paddingHorizontal:11,paddingVertical:9,borderRadius:9,borderWidth:1,borderColor:colors.border,backgroundColor:colors.surfaceRaised},choiceActive:{borderColor:colors.accent,backgroundColor:colors.accentSoft},choiceText:{color:colors.muted,fontSize:10,fontWeight:'700'},choiceTextActive:{color:colors.accent}, hint:{color:colors.muted,fontSize:11,lineHeight:19,marginBottom:13},reset:{marginTop:18,alignItems:'center',padding:12,borderRadius:10,borderWidth:1,borderColor:colors.border},resetText:{color:colors.muted,fontSize:11},warning:{marginTop:14,padding:12,borderRadius:10,backgroundColor:colors.accentSoft},warningText:{color:colors.accent,fontSize:10,lineHeight:18}
});
