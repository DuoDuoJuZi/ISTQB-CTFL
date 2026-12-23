import {enterExam,showRecord} from './attempts.js?v=8';
import {openExam} from './quiz.js?v=8';
import {msg,storageError,unavailable} from './ui.js?v=8';

async function loadExam(){
 const entry=await enterExam();
 if(entry.record)return showRecord(entry.record.id);
 if(!entry.run)return unavailable();
 openExam(entry.run);
 if(entry.forked)msg('已复制当前进度。此标签页将独立答题和交卷。');
}
loadExam().catch(storageError);
