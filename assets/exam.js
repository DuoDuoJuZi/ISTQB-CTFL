import {enterExam,showRecord} from './attempts.js';
import {openExam} from './quiz.js';
import {msg,storageError,unavailable} from './ui.js';

async function loadExam(){
 const entry=await enterExam();
 if(entry.record)return showRecord(entry.record.id);
 if(!entry.run)return unavailable();
 openExam(entry.run);
 if(entry.forked)msg('已复制当前进度。此标签页将独立答题和交卷。');
}
loadExam().catch(storageError);
