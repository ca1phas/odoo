"""a press noted by nobody (no owner), as if another person had pressed the button: projectr_note.py <words> <record id> <ms from now>"""
import sys,time; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft']
from fixlib import *
words,rid,ms=sys.argv[1],sys.argv[2],int(sys.argv[3]); at=int(time.time()*1000)+ms
r=s.api_call('Worksheet','AddWorksheetRow',{'worksheetId':'6b2b7770bb0a1fd6d9c3d82a','appId':APP,'receiveControls':[{'controlId':'6b2b7771bb0a1fd6d9c3d834','type':2,'value':f'press/{words}/{rid}'},{'controlId':'6b2d9d2b3c113f177063ee26','type':2,'value':str(at)},{'controlId':'ownerid','type':26,'value':'[]'}],'triggerWorkflow':False})
d=r.get('data',r); d=d.get('data',d) if isinstance(d,dict) else d; rid2=d.get('rowid') if isinstance(d,dict) else ''
s.api_call('Worksheet','UpdateWorksheetRow',{'worksheetId':'6b2b7770bb0a1fd6d9c3d82a','rowId':rid2,'appId':APP,'newOldControl':[{'controlId':'ownerid','type':26,'value':'[]'}],'triggerWorkflow':False})
say('note',d.get('rowid') if isinstance(d,dict) else str(d)[:200],'owner',str(d.get('ownerid'))[:80] if isinstance(d,dict) else '','at',at)
