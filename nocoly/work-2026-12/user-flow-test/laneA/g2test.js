const fs=require('fs'); const code=fs.readFileSync('/tmp/claude-0/s/904649822862/scratchpad/uat/laneA/g2.js','utf8');
const run=i=>new Function('input','var output;'+code+';return output;')(i);
console.log(run({team:'Penang',mine:'Boon Hong Chai (Travis),Ali',names:'["Klang Valley","North"]',theirs:'["Boon Hong Chai (Travis),Siti","Ali,Boon Hong Chai (Travis)"]'}));
console.log(run({team:'Penang',mine:'Ali',names:'',theirs:''}), run({team:'Penang',mine:'',names:'[]',theirs:'[]'}), run({mine:'Ali',names:['X'],theirs:['Ali']}), run({}));
