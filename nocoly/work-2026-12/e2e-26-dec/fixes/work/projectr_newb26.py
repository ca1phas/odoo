import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft','/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work']
from projectr_btn import *
F='E2E-NEW-B26'; w=Sheet('Employees',F,'projectr')
w.change({'Archive Employee On':{'desc':'The day the employee is archived. Left empty: at once when the departure date is today or earlier, otherwise the day after it. A day before the departure date is not used.'}},'the help text says when the employee is archived')
save_button(w,'Archive',{'desc':"Register the employee's departure. With a departure date of today or earlier the employee is archived at once, with a later one on the day after it."},'the help text says when the employee is archived',F)
