import sys
from dur import rows,P
for w,n in (('6ac628f6f43c1c6efbfc45cd','RESERVE'),('6afc6b3d13d72f8ee4cd4ee6','CHECK'),('6ac5afa8f43c1c6efbf32dea','BUTTON'),('6b2e82f6becccd95cfdd0c0c','TURN')):
    R=rows(w,sys.argv[1]); D=[int((P(r['completeDate'])-P(r['createDate'])).total_seconds()) for r in R if r.get('completeDate')]
    import collections; print(n,len(R),collections.Counter(r['status'] for r in R),sorted(D))
