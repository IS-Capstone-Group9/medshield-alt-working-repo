import unittest
from decimal import Decimal as D
from analyze import contributions


class ContributionChecks(unittest.TestCase):
    def test_signed_offsets_reconcile_including_disappeared_labels(self):
        current=[{'product':'A','net_php':'80'},{'product':'B','net_php':'60'}]
        prior=[[{'product':'A','net_php':'50'},{'product':'C','net_php':'20'}]]*6
        out=contributions(current,prior,'product')
        self.assertEqual(sum(r['contribution_to_underforecast_php'] for r in out),D(70))
        self.assertEqual({r['label']:r['contribution_to_underforecast_php'] for r in out},{'A':D(30),'B':D(60),'C':D(-20)})

    def test_observed_zero_label_is_not_absent_and_alias_mapping_conserves_value(self):
        current=[{'product':'NEW_NAME','net_php':'90'},{'product':'ZERO','net_php':'10'}]
        prior=[[{'product':'OLD_NAME','net_php':'30'},{'product':'ZERO','net_php':'0'}]]*6
        labels=contributions(current,prior,'product')
        self.assertTrue(next(r for r in labels if r['label']=='NEW_NAME')['absent_from_prior_six_recorded'])
        self.assertFalse(next(r for r in labels if r['label']=='ZERO')['absent_from_prior_six_recorded'])
        families=contributions(current,prior,'product',{'NEW_NAME':'FAMILY','OLD_NAME':'FAMILY','ZERO':'ZERO'})
        self.assertFalse(next(r for r in families if r['label']=='FAMILY')['absent_from_prior_six_recorded'])
        self.assertEqual(sum(r['contribution_to_underforecast_php'] for r in families),D(70))

    def test_missing_family_mapping_remains_explicit_and_conserves_value(self):
        out=contributions([{'product':'UNKNOWN','net_php':'100'}],[[]]*6,'product',{})
        self.assertEqual(out[0]['label'],'UNMAPPED: UNKNOWN')
        self.assertEqual(out[0]['contribution_to_underforecast_php'],D(100))
