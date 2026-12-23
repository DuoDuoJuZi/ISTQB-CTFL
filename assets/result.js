import {resultFor,getId} from './attempts.js?v=8';
import {openResults} from './quiz.js?v=8';
import {unavailable} from './ui.js?v=8';

const record=resultFor(getId());
if(record)openResults({...record});
else unavailable();
