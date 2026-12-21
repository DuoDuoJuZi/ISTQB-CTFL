import {resultFor,getId} from './attempts.js';
import {openResults} from './quiz.js';
import {unavailable} from './ui.js';

const record=resultFor(getId());
if(record)openResults({...record});
else unavailable();
