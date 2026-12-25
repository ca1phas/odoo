import sys; sys.path.insert(0,'.')
from fixlib import *
for n in ('POS Orders','Sessions'):
    w=Sheet(n,'POS-B13','pos'); w.change({'POS Payments':{'viewId':'6ad9d4d8fe0c0b51fb8e3480'}},'payments open under the view All, where Delete is off')
    print(n,w.c('POS Payments').get('viewId'))
