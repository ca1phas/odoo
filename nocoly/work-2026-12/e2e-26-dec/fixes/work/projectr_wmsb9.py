"""E2E-WMS-B9: the list Stock Moves of a stock reference names the transfer and the two places of each line"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft']
from fixlib import *
w=Sheet('Stock References','E2E-WMS-B9','projectr'); COL=['6ac327555e337edf2bf1bf5c','6ac327555e337edf2bf1bf62','6ac327555e337edf2bf1bf4c','6ac327555e337edf2bf1bf48','6ac322a60e590eb436fe2d92','6ac322a60e590eb436fe2d93','6ac322a60e590eb436fe2d95']
w.change({'6ac327555e337edf2bf1bf69':{'showControls':COL}},'the list names the transfer and the two places of each stock move'); M=Sheet('Stock Moves'); N={c['controlId']:c['controlName'] for c in M.controls}; say([N[i] for i in w.c('6ac327555e337edf2bf1bf69')['showControls']])
